import type {Request} from "express";

export interface IUser {
    name: string,
    email: string,
    password: string,
    role?: 'attendee' | 'organizer'
}

export interface IEvent {
  title: string,
  description: string,
  category: string,
  date: string,
  location: string,
  total_seats: number,
  price: number,
} 


export type AuthRequest = Request & {
  user: {
    id: number,
    role: string
  }
}

export type BookingStatus = "confirmed" | "cancelled";