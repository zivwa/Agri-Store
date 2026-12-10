import { MapPin } from "lucide-react";

export default function DeliveryLocation() {
  return (
    <div className="agri-delivery-location" aria-label="Delivery location: Bengaluru, 560001">
      <MapPin size={19} aria-hidden="true" />
      <span>
        <small>Deliver to</small>
        <strong>Bengaluru – 560001</strong>
      </span>
    </div>
  );
}
