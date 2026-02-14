import { NextResponse } from 'next/server';
import { snap } from '@/lib/midtrans';
import { createClient } from '@supabase/supabase-js';

// Init Supabase Admin (untuk bypass RLS saat insert booking server-side)
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY! // Butuh Service Role Key di env!
);

export async function POST(request: Request) {
    const body = await request.json();
    const { userDetails, bookingDetails } = body;

    // 1. Validasi Ketersediaan (Cek Allotment lagi biar aman)
    // ... (Logika query ke daily_availability)

    // 2. Buat Order ID Unik
    const orderId = `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    // 3. Parameter ke Midtrans
    const parameter = {
        transaction_details: {
            order_id: orderId,
            gross_amount: bookingDetails.totalPrice,
        },
        customer_details: {
            first_name: userDetails.name,
            email: userDetails.email,
            phone: userDetails.phone,
        },
        item_details: [
            {
                id: bookingDetails.roomId,
                price: bookingDetails.pricePerNight,
                quantity: bookingDetails.nights,
                name: bookingDetails.roomName,
            },
        ],
    };

    try {
        // 4. Minta Token ke Midtrans
        const transaction = await snap.createTransaction(parameter);

        // 5. Simpan Booking ke Supabase (Status: Pending)
        const { error } = await supabase.from('bookings').insert({
            id: orderId,
            customer_name: userDetails.name,
            customer_email: userDetails.email,
            customer_phone: userDetails.phone,
            check_in: bookingDetails.checkIn,
            check_out: bookingDetails.checkOut,
            total_price: bookingDetails.totalPrice,
            status: 'pending',
            snap_token: transaction.token,
            // property_id dll...
        });

        if (error) throw error;

        return NextResponse.json({ token: transaction.token, orderId });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create transaction' }, { status: 500 });
    }
}