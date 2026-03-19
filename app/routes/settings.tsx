import { useState } from "react";
import { useFetcher, useLoaderData } from "react-router";
import type { Route } from "./+types/settings";
import { prisma } from "~/lib/db/prisma.server";

interface Library {
  name: string;
  collectionToken: string;
}

export function meta() {
  return [{ title: "Settings — Flynn the Librarian" }];
}

export async function loader() {
  const rows = await prisma.appSetting.findMany();
  const settings = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return { settings };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent")?.toString();

  if (intent === "save-library") {
    const collectionToken = formData.get("collectionToken")?.toString() ?? "";
    const libraryName = formData.get("libraryName")?.toString() ?? "";
    await Promise.all([
      prisma.appSetting.upsert({
        where: { key: "libby.collectionToken" },
        update: { value: collectionToken },
        create: { key: "libby.collectionToken", value: collectionToken },
      }),
      prisma.appSetting.upsert({
        where: { key: "libby.libraryName" },
        update: { value: libraryName },
        create: { key: "libby.libraryName", value: libraryName },
      }),
    ]);
    return { ok: true };
  }

  if (intent === "save-worldcat") {
    const wskey = formData.get("wskey")?.toString() ?? "";
    const zipCode = formData.get("zipCode")?.toString() ?? "";
    await Promise.all([
      prisma.appSetting.upsert({
        where: { key: "worldcat.wskey" },
        update: { value: wskey },
        create: { key: "worldcat.wskey", value: wskey },
      }),
      prisma.appSetting.upsert({
        where: { key: "user.zipCode" },
        update: { value: zipCode },
        create: { key: "user.zipCode", value: zipCode },
      }),
    ]);
    return { ok: true };
  }

  return { ok: false };
}

export default function Settings() {
  const { settings } = useLoaderData<typeof loader>();

  const initialLibrary =
    settings["libby.collectionToken"] && settings["libby.libraryName"]
      ? { name: settings["libby.libraryName"], collectionToken: settings["libby.collectionToken"] }
      : null;

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLibrary, setSelectedLibrary] = useState<Library | null>(initialLibrary);
  const librarySearchFetcher = useFetcher<{ libraries: Library[] }>();
  const librarySaveFetcher = useFetcher();
  const worldcatFetcher = useFetcher();

  const searchResults: Library[] = librarySearchFetcher.data?.libraries ?? [];
  const showDropdown = searchQuery.trim().length > 1 && searchResults.length > 0;

  function handleSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    const q = e.target.value;
    setSearchQuery(q);
    if (q.trim().length > 1) {
      librarySearchFetcher.load(`/api/library-search?q=${encodeURIComponent(q)}`);
    }
  }

  function handleSelectLibrary(lib: Library) {
    setSelectedLibrary(lib);
    setSearchQuery("");
    librarySaveFetcher.submit(
      { intent: "save-library", collectionToken: lib.collectionToken, libraryName: lib.name },
      { method: "post", action: "/settings" },
    );
  }

  const librarySaved = librarySaveFetcher.state === "idle" && librarySaveFetcher.data != null;
  const worldcatSaved = worldcatFetcher.state === "idle" && worldcatFetcher.data != null;

  return (
    <div className="max-w-xl space-y-8">
      <h2 className="text-lg font-semibold text-gray-700">Settings</h2>

      {/* Libby / OverDrive */}
      <section className="bg-white rounded-lg border border-gray-200 px-5 py-5 space-y-4">
        <h3 className="text-base font-medium text-gray-900">Libby Library</h3>
        <p className="text-sm text-gray-500">
          Search for your library by name to enable Kindle ebook availability checking via Libby /
          OverDrive.
        </p>

        {selectedLibrary && (
          <div className="flex items-center justify-between rounded-md bg-blue-50 border border-blue-200 px-3 py-2 text-sm text-blue-800">
            <span>
              <span className="font-medium">Selected:</span> {selectedLibrary.name}
            </span>
            <button
              type="button"
              onClick={() => setSelectedLibrary(null)}
              className="ml-3 text-blue-500 hover:text-blue-700 text-xs"
            >
              Change
            </button>
          </div>
        )}

        <div className="relative">
          <label htmlFor="library-search" className="block text-sm font-medium text-gray-700 mb-1">
            Search library name
          </label>
          <input
            id="library-search"
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="e.g. Seattle Public Library"
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {showDropdown && (
            <ul className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-md shadow-lg max-h-48 overflow-auto">
              {searchResults.map((lib) => (
                <li key={lib.collectionToken}>
                  <button
                    type="button"
                    onClick={() => handleSelectLibrary(lib)}
                    className="w-full text-left px-3 py-2 text-sm text-gray-800 hover:bg-blue-50"
                  >
                    {lib.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {librarySaved && <p className="text-sm text-green-600">Library saved.</p>}
      </section>

      {/* WorldCat */}
      <section className="bg-white rounded-lg border border-gray-200 px-5 py-5 space-y-4">
        <h3 className="text-base font-medium text-gray-900">WorldCat</h3>
        <p className="text-sm text-gray-500">
          Enter your OCLC WorldCat WSKey and zip code to check physical library holdings.{" "}
          <a
            href="https://platform.worldcat.org/wskey/"
            target="_blank"
            rel="noreferrer"
            className="text-blue-600 hover:underline"
          >
            Get a free WSKey →
          </a>
        </p>

        <worldcatFetcher.Form method="post" action="/settings" className="space-y-3">
          <input type="hidden" name="intent" value="save-worldcat" />

          <div className="space-y-1">
            <label htmlFor="wskey" className="block text-sm font-medium text-gray-700">
              WSKey
            </label>
            <input
              id="wskey"
              name="wskey"
              type="text"
              defaultValue={settings["worldcat.wskey"] ?? ""}
              placeholder="your-wskey"
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="zipCode" className="block text-sm font-medium text-gray-700">
              Zip Code
            </label>
            <input
              id="zipCode"
              name="zipCode"
              type="text"
              defaultValue={settings["user.zipCode"] ?? ""}
              placeholder="98101"
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700"
            >
              Save
            </button>
            {worldcatSaved && <span className="text-sm text-green-600">Saved.</span>}
          </div>
        </worldcatFetcher.Form>
      </section>
    </div>
  );
}
