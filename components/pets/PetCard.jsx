import Button from '@/components/ui/Button';

export default function PetCard({ pet, onEdit, onDelete }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <img
          src={`https://api.dicebear.com/7.x/fun-emoji/svg?seed=${encodeURIComponent(pet.name)}&backgroundColor=fef3c7`}
          alt={pet.name}
          width={48}
          height={48}
          style={{ borderRadius: '50%', border: '2px solid #fde68a', flexShrink: 0 }}
        />
        <div>
          <p className="font-semibold text-gray-800">{pet.name}</p>
          <p className="text-sm text-gray-500">{pet.breed || 'Unknown breed'} · {pet.age || 0} yrs</p>
          {pet.notes && <p className="text-xs text-gray-400 mt-1">{pet.notes}</p>}
        </div>
      </div>
      <div className="flex gap-2 shrink-0">
        <Button variant="outline" onClick={() => onEdit(pet)}>Edit</Button>
        <Button variant="danger" onClick={() => onDelete(pet._id)}>Delete</Button>
      </div>
    </div>
  );
}
