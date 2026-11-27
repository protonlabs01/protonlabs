import { Request, Response } from 'express';
import { db } from '../db/connection.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt.js';
import {
  customerRegistrationSchema,
  customerLoginSchema,
  adminLoginSchema,
  refreshTokenSchema,
} from '../validators/auth.js';

export async function registerCustomer(req: Request, res: Response) {
  try {
    const validatedData = customerRegistrationSchema.parse(req.body);

    const existingUser = await db
      .selectFrom('users')
      .where('email', '=', validatedData.email)
      .selectAll()
      .executeTakeFirst();

    if (existingUser) {
      return res.status(409).json({
        error: {
          code: 'EMAIL_EXISTS',
          message: 'Email already registered',
        },
      });
    }

    const existingGstin = await db
      .selectFrom('customers')
      .where('gstin', '=', validatedData.gstin)
      .selectAll()
      .executeTakeFirst();

    if (existingGstin) {
      return res.status(409).json({
        error: {
          code: 'GSTIN_EXISTS',
          message: 'GSTIN already registered',
        },
      });
    }

    const passwordHash = await hashPassword(validatedData.password);

    const user = await db
      .insertInto('users')
      .values({
        email: validatedData.email,
        password_hash: passwordHash,
        role: 'customer',
        is_active: true,
      })
      .returningAll()
      .executeTakeFirstOrThrow();

    const customer = await db
      .insertInto('customers')
      .values({
        organization_name: validatedData.organizationName,
        contact_person_name: validatedData.contactPerson,
        email: validatedData.email,
        phone: validatedData.phone,
        gstin: validatedData.gstin,
        billing_address: {
          line1: validatedData.billingAddress.line1,
          line2: validatedData.billingAddress.line2 || null,
          city: validatedData.billingAddress.city,
          state: validatedData.billingAddress.state,
          pincode: validatedData.billingAddress.pincode,
        },
        has_credit: false,
        credit_limit: null,
        payment_terms: null,
      })
      .returningAll()
      .executeTakeFirstOrThrow();

    await db
      .updateTable('users')
      .set({ customer_id: customer.id })
      .where('id', '=', user.id)
      .execute();

    await db
      .insertInto('addresses')
      .values({
        customer_id: customer.id,
        type: 'billing',
        contact_name: validatedData.contactPerson,
        phone: validatedData.phone,
        address_line_1: validatedData.billingAddress.line1,
        address_line_2: validatedData.billingAddress.line2 || null,
        city: validatedData.billingAddress.city,
        state: validatedData.billingAddress.state,
        postal_code: validatedData.billingAddress.pincode,
        country: 'India',
        is_default: true,
      })
      .execute();

    return res.status(201).json({
      message: 'Registration successful. Your account is pending approval.',
      userId: user.id,
      customerId: customer.id,
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid input data',
          details: error.errors,
        },
      });
    }

    console.error('Registration error:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Registration failed',
      },
    });
  }
}

export async function loginCustomer(req: Request, res: Response) {
  try {
    const validatedData = customerLoginSchema.parse(req.body);

    const user = await db
      .selectFrom('users')
      .where('email', '=', validatedData.email)
      .where('role', '=', 'customer')
      .selectAll()
      .executeTakeFirst();

    if (!user) {
      return res.status(401).json({
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password',
        },
      });
    }

    if (!user.is_active) {
      return res.status(403).json({
        error: {
          code: 'ACCOUNT_INACTIVE',
          message: 'Account is inactive',
        },
      });
    }

    const isPasswordValid = await verifyPassword(validatedData.password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password',
        },
      });
    }

    const customer = user.customer_id
      ? await db
          .selectFrom('customers')
          .where('id', '=', user.customer_id)
          .selectAll()
          .executeTakeFirst()
      : null;

    if (!customer) {
      return res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Customer record not found',
        },
      });
    }

    const tokenPayload = {
      userId: user.id,
      email: user.email,
      role: 'customer' as const,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Also set session for server-side authentication
    if (req.session) {
      req.session.userId = user.id;
      req.session.email = user.email;
      req.session.role = 'customer';
    }

    return res.status(200).json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      customer: {
        id: customer.id,
        organizationName: customer.organization_name,
        hasCredit: customer.has_credit,
      },
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid input data',
          details: error.errors,
        },
      });
    }

    console.error('Login error:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Login failed',
      },
    });
  }
}

export async function loginAdmin(req: Request, res: Response) {
  try {
    const validatedData = adminLoginSchema.parse(req.body);

    const user = await db
      .selectFrom('users')
      .where('email', '=', validatedData.email)
      .where('role', '=', 'admin')
      .selectAll()
      .executeTakeFirst();

    if (!user) {
      return res.status(401).json({
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password',
        },
      });
    }

    if (!user.is_active) {
      return res.status(403).json({
        error: {
          code: 'ACCOUNT_INACTIVE',
          message: 'Account is inactive',
        },
      });
    }

    const isPasswordValid = await verifyPassword(validatedData.password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password',
        },
      });
    }


    if (req.session) {
      req.session.userId = user.id;
      req.session.email = user.email;
      req.session.role = 'admin';
    }

    return res.status(200).json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid input data',
          details: error.errors,
        },
      });
    }

    console.error('Admin login error:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Login failed',
      },
    });
  }
}

export async function refreshAccessToken(req: Request, res: Response) {
  try {
    const validatedData = refreshTokenSchema.parse(req.body);

    const payload = verifyRefreshToken(validatedData.refreshToken);

    const user = await db
      .selectFrom('users')
      .where('id', '=', payload.userId)
      .where('is_active', '=', true)
      .selectAll()
      .executeTakeFirst();

    if (!user) {
      return res.status(401).json({
        error: {
          code: 'INVALID_TOKEN',
          message: 'Invalid or expired refresh token',
        },
      });
    }

    const newAccessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role as 'customer' | 'admin',
    });

    const newRefreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role as 'customer' | 'admin',
    });

    return res.status(200).json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error: any) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: {
          code: 'INVALID_TOKEN',
          message: 'Invalid or expired refresh token',
        },
      });
    }

    if (error.name === 'ZodError') {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid input data',
          details: error.errors,
        },
      });
    }

    console.error('Token refresh error:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Token refresh failed',
      },
    });
  }
}

export async function logoutAdmin(req: Request, res: Response) {
  if (req.session) {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Logout failed',
          },
        });
      }
      res.clearCookie('connect.sid');
      return res.status(200).json({ message: 'Logout successful' });
    });
  } else {
    return res.status(200).json({ message: 'Logout successful' });
  }
}
