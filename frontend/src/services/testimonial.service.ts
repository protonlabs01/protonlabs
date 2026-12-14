import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export interface Testimonial {
  id: number;
  customer_name: string;
  company_name: string;
  role: string | null;
  testimonial_text: string;
  rating: number;
  photo_url: string | null;
  is_featured: boolean;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export const testimonialService = {
  // Public endpoint
  async getPublicTestimonials(featured: boolean = false): Promise<Testimonial[]> {
    const response = await axios.get(`${API_URL}/testimonials`, {
      params: { featured: featured.toString() },
    });
    return response.data.testimonials;
  },

  // Admin endpoints
  async listAll(): Promise<Testimonial[]> {
    const response = await axios.get(`${API_URL}/admin/testimonials`, {
      withCredentials: true,
    });
    return response.data.testimonials;
  },

  async getById(id: number): Promise<Testimonial> {
    const response = await axios.get(`${API_URL}/admin/testimonials/${id}`, {
      withCredentials: true,
    });
    return response.data;
  },

  async create(data: Partial<Testimonial>): Promise<Testimonial> {
    const response = await axios.post(`${API_URL}/admin/testimonials`, data, {
      withCredentials: true,
    });
    return response.data;
  },

  async update(id: number, data: Partial<Testimonial>): Promise<Testimonial> {
    const response = await axios.put(`${API_URL}/admin/testimonials/${id}`, data, {
      withCredentials: true,
    });
    return response.data;
  },

  async delete(id: number): Promise<void> {
    await axios.delete(`${API_URL}/admin/testimonials/${id}`, {
      withCredentials: true,
    });
  },
};
