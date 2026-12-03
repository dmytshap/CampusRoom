export interface Booking {
  booking_id?: number;
  user_id: number;
  room_id: number;
  start_time: string;
  end_time: string;
  created_at: string;
}
