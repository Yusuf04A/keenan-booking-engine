import Image from 'next/image';

export default function RoomCard({ room, onBook }: { room: any, onBook: () => void }) {
    return (
        <div className="bg-white rounded-lg shadow-sm border border-stone-200 overflow-hidden flex flex-col md:flex-row mb-6">
            <div className="relative w-full md:w-1/3 h-64">
                <Image src={room.image_url} alt={room.name} fill className="object-cover" />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                    <h3 className="text-2xl font-serif text-stone-800 mb-2">{room.name}</h3>
                    <div className="text-sm text-stone-500 mb-4">
                        {room.facilities.map((f: string) => (
                            <span key={f} className="mr-4 inline-flex items-center">
                                🏷️ {f}
                            </span>
                        ))}
                    </div>
                </div>
                <div className="flex justify-between items-end">
                    <div>
                        <span className="text-xs text-stone-400">Start from</span>
                        <p className="text-xl font-bold text-[#C69C47]">
                            IDR {room.base_price.toLocaleString('id-ID')}
                        </p>
                    </div>
                    <button
                        onClick={onBook}
                        className="bg-[#C69C47] text-white px-6 py-2 rounded hover:bg-[#A57F35] transition"
                    >
                        BOOK NOW
                    </button>
                </div>
            </div>
        </div>
    );
}