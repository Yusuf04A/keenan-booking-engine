import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: Request) {
    try {
        const json = await request.json();

        // 1. Verifikasi Signature Key (Keamanan: Memastikan ini dari Midtrans asli)
        const signatureKey = json.signature_key;
        const orderId = json.order_id;
        const statusCode = json.status_code;
        const grossAmount = json.gross_amount;
        const serverKey = process.env.MIDTRANS_SERVER_KEY;

        const hash = crypto.createHash('sha512')
            .update(orderId + statusCode + grossAmount + serverKey)
            .digest('hex');

        if (hash !== signatureKey) {
            return NextResponse.json({ message: 'Invalid signature' }, { status: 403 });
        }

        // 2. Tentukan Status Booking
        let bookingStatus = 'pending';
        const transactionStatus = json.transaction_status;
        const fraudStatus = json.fraud_status;

        if (transactionStatus == 'capture') {
            if (fraudStatus == 'challenge') bookingStatus = 'pending'; // review manual
            else bookingStatus = 'paid';
        } else if (transactionStatus == 'settlement') {
            bookingStatus = 'paid';
        } else if (transactionStatus == 'cancel' || transactionStatus == 'deny' || transactionStatus == 'expire') {
            bookingStatus = 'cancelled';
        }

        // 3. Update Database
        if (bookingStatus !== 'pending') {
            // Update status booking
            await supabase.from('bookings')
                .update({ status: bookingStatus })
                .eq('id', orderId);

            // Jika PAID, kurangi allotment
            if (bookingStatus === 'paid') {
                // Logic: Loop tanggal check-in sampai check-out, update daily_availability
                // increment booked_count
            }
            // Jika CANCEL dan sebelumnya sudah paid (refund case), kembalikan allotment
        }

        return NextResponse.json({ message: 'OK' });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ message: 'Error' }, { status: 500 });
    }
}