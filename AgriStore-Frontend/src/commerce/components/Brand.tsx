import { Link } from "react-router-dom";
import { ResilientImage } from "../../components/ResilientImage";
import { asset } from "../../data/catalogue";

export default function Brand() {
  return (
    <Link to="/" className="brand commerce-brand" aria-label="AgriStore home">
      <ResilientImage src={asset("agristore-header-logo")} alt="" />
    </Link>
  );
}
