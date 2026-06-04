import logo from "@/assets/nexmart-logo.png";
import { Link } from "@tanstack/react-router";

export function Logo({ withWordmark = true, className = "" }: { withWordmark?: boolean; className?: string }) {
  return (
    <Link to="/" className={`flex items-center gap-2 ${className}`}>
      <img src={logo} alt="NexMart" width={36} height={36} className="h-9 w-9 object-contain" />
      {withWordmark && (
        <span className="text-xl font-bold tracking-tight text-primary">
          Nex<span className="text-accent">Mart</span>
        </span>
      )}
    </Link>
  );
}
