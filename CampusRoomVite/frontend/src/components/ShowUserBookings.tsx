import { type Booking } from '../types/BookingType'
import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

function ShowUserBookings() {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [error, setError] = useState<string | null>(null);


    const user = useAuth()
    if (!user || !user.user) {
        return;
    }
    const userId = user.user.user_id

    const usersBookings =  async () => {
        useEffect(() => {
            fetch(`/api/bookings/${userId}`)
            .then((res) => res.json())
            .then((data: Booking[]))
            .catch((err: unknown) => console.error(err))
        }, [])
    }
   



}


export default ShowUserBookings;