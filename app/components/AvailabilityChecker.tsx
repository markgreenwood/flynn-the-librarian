import { useFetcher, Link } from "react-router";
import type { LibbyResult } from "~/lib/availability/overdrive-service";
import type { CatalogResult } from "~/lib/availability/bibliocommons-service";
import type { OreillyResult } from "~/lib/availability/oreilly-service";

interface AvailabilityData {
  libby: LibbyResult | null;
  catalog: CatalogResult | null;
  oreilly: OreillyResult | null;
}

interface AvailabilityCheckerProps {
  itemId: string;
}

export function AvailabilityChecker({ itemId }: AvailabilityCheckerProps) {
  const fetcher = useFetcher<AvailabilityData>();
  const isLoading = fetcher.state !== "idle";
  const data = fetcher.data;

  function checkAvailability() {
    fetcher.load(`/api/availability?itemId=${encodeURIComponent(itemId)}`);
  }

  if (!data && !isLoading) {
    return (
      <button
        type="button"
        onClick={checkAvailability}
        className="mt-1 text-xs text-blue-600 hover:underline"
      >
        Check availability
      </button>
    );
  }

  if (isLoading) {
    return <p className="mt-1 text-xs text-gray-400">Checking availability…</p>;
  }

  const { libby, catalog, oreilly } = data!;
  const neitherConfigured = libby === null && catalog === null && oreilly === null;

  if (neitherConfigured) {
    return (
      <p className="mt-1 text-xs text-gray-400">
        <Link to="/settings" className="text-blue-500 hover:underline">
          Configure in Settings →
        </Link>
      </p>
    );
  }

  return (
    <div className="mt-1 space-y-0.5">
      {libby !== null && <LibbyRow result={libby} />}
      {catalog !== null && <LibraryCatalogRow result={catalog} />}
      {oreilly !== null && <OreillyRow result={oreilly} />}
    </div>
  );
}

function LibbyRow({ result }: { result: LibbyResult }) {
  const label = !result.found
    ? "Not in Libby collection"
    : result.available
      ? "Available on Libby"
      : result.waitlistWeeks != null
        ? `Libby waitlist (~${result.waitlistWeeks} wk)`
        : "On Libby waitlist";

  const color = result.available
    ? "text-green-600"
    : result.found
      ? "text-amber-600"
      : "text-gray-400";

  return (
    <p className={`text-xs ${color}`}>
      📱{" "}
      {result.url ? (
        <a href={result.url} target="_blank" rel="noreferrer" className="hover:underline">
          {label}
        </a>
      ) : (
        label
      )}
    </p>
  );
}

function OreillyRow({ result }: { result: OreillyResult }) {
  const label = result.found ? "Available on O'Reilly" : "Not on O'Reilly Learning";
  const color = result.found ? "text-green-600" : "text-gray-400";
  return (
    <p className={`text-xs ${color}`}>
      📚{" "}
      {result.found && result.url ? (
        <a href={result.url} target="_blank" rel="noreferrer" className="hover:underline">
          {label}
        </a>
      ) : (
        label
      )}
    </p>
  );
}

function LibraryCatalogRow({ result }: { result: CatalogResult }) {
  if (!result.found) {
    return <p className="text-xs text-gray-400">🏛 Not in library catalog</p>;
  }

  const hasCopies = result.copiesAvailable > 0;
  const color = hasCopies ? "text-green-600" : "text-amber-600";

  const branchesWithCopies = result.branches.filter((b) => b.copiesAvailable > 0);

  const label = hasCopies
    ? `Available at library (${result.copiesAvailable} of ${result.copiesTotal} copies)`
    : result.holdsCount != null
      ? `On hold queue (${result.holdsCount} hold${result.holdsCount !== 1 ? "s" : ""})`
      : "No copies available";

  return (
    <div>
      <p className={`text-xs ${color}`}>
        🏛{" "}
        {result.url ? (
          <a href={result.url} target="_blank" rel="noreferrer" className="hover:underline">
            {label}
          </a>
        ) : (
          label
        )}
      </p>
      {hasCopies && branchesWithCopies.length > 1 && (
        <ul className="mt-0.5 ml-4 space-y-0 text-xs text-gray-500">
          {branchesWithCopies.map((b) => (
            <li key={b.name}>
              {b.name} — {b.copiesAvailable}/{b.copiesTotal}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
