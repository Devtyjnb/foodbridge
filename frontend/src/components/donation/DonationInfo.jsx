export default function DonationInfo({ d }) {
  return (
    <>
      {d.images[0] && <img src={d.images[0].url} alt={d.foodName} className="mb-3 h-40 rounded-lg object-cover" />}
      <h2 className="text-xl font-semibold">{d.foodName}</h2>
      <p>{d.description}</p>
      <p>{d.quantity} {d.unit}, about {d.estimatedKg} kg. {d.category}, {d.dietary}.</p>
      <p>Allergens: {d.allergens}. Storage: {d.storage}.</p>
      <p>Prepared {new Date(d.preparedAt).toLocaleString()}</p>
      <p className="font-semibold text-urgent">Pick up by {new Date(d.pickupDeadline).toLocaleString()}</p>
      {d.distance !== undefined && <p>About {(d.distance / 1000).toFixed(1)} km away</p>}
    </>
  );
}