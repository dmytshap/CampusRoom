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

    
    useEffect(() => {
        if(!userId) return;

        fetch(`/api/bookings/${userId}`)
        .then(async (res) => res.json() as Promise<Booking[]>)
        .then((data: Booking[]) => {setBookings(data); setError(null)})
        .catch((err: unknown) => console.error(err))
    }, [userId])
    
   
    function ShowBookings(bookings: Booking[]) {
        
        return (
            <>
                <ul>
                    {bookings.map((booking) => (
                        <>
                        <li key={booking.booking_id}></li>
                        <div>
                            <div>Booked room {booking.room_id}</div>
                            <div>
                                Bookings time {booking.start_time} - {booking.end_time}
                            </div>
                            <div>Booking created {booking.created_at}</div>
                        </div>
                        </>
                    ))}
                </ul>
            </>
        )
    }

    return (
        <>
            {ShowBookings(bookings)}
        </>
    )


}


export default ShowUserBookings;