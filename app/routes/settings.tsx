import { useFetcher, useLoaderData } from "react-router";
import type { Route } from "./+types/settings";
import { prisma } from "~/lib/db/prisma.server";
import { SETTING_KEYS } from "~/lib/settings/keys";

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
    const libraryId = formData.get("libraryId")?.toString().trim() ?? "";
    if (!libraryId) return { libraryError: "Library ID is required." };

    let libraryName: string;
    try {
      const resp = await fetch(
        `https://thunder.api.overdrive.com/v2/libraries/${encodeURIComponent(libraryId)}`,
      );
      if (!resp.ok)
        return { libraryError: "Library not found. Please check the ID and try again." };
      const data = (await resp.json()) as { name?: string };
      libraryName = data.name ?? libraryId;
    } catch {
      return { libraryError: "Could not reach the OverDrive API. Please try again." };
    }

    await Promise.all([
      prisma.appSetting.upsert({
        where: { key: SETTING_KEYS.libbyCollectionToken },
        update: { value: libraryId },
        create: { key: SETTING_KEYS.libbyCollectionToken, value: libraryId },
      }),
      prisma.appSetting.upsert({
        where: { key: SETTING_KEYS.libbyLibraryName },
        update: { value: libraryName },
        create: { key: SETTING_KEYS.libbyLibraryName, value: libraryName },
      }),
    ]);
    return { librarySaved: true, libraryName };
  }

  if (intent === "save-oreilly") {
    const oreillyEnabled = formData.get("oreillyEnabled") === "true";
    await prisma.appSetting.upsert({
      where: { key: SETTING_KEYS.oreillyEnabled },
      update: { value: oreillyEnabled ? "true" : "false" },
      create: { key: SETTING_KEYS.oreillyEnabled, value: oreillyEnabled ? "true" : "false" },
    });
    return { oreillySaved: true, oreillyEnabled };
  }

  if (intent === "save-catalog") {
    const catalogSubdomain = formData.get("catalogSubdomain")?.toString().trim() ?? "";
    if (!catalogSubdomain) return { catalogError: "Subdomain is required." };

    try {
      const resp = await fetch(`https://${catalogSubdomain}.bibliocommons.com/`);
      if (!resp.ok)
        return {
          catalogError:
            "Could not reach that BiblioCommons subdomain. Please check it and try again.",
        };
    } catch {
      return {
        catalogError:
          "Could not reach the library catalog. Please check the subdomain and try again.",
      };
    }

    await prisma.appSetting.upsert({
      where: { key: SETTING_KEYS.catalogSubdomain },
      update: { value: catalogSubdomain },
      create: { key: SETTING_KEYS.catalogSubdomain, value: catalogSubdomain },
    });
    return { catalogSaved: true };
  }

  return { ok: false };
}

export default function Settings() {
  const { settings } = useLoaderData<typeof loader>();
  const librarySaveFetcher = useFetcher<typeof action>();
  const catalogFetcher = useFetcher<typeof action>();
  const oreillyFetcher = useFetcher<typeof action>();

  const savedLibraryName =
    (librarySaveFetcher.data as { libraryName?: string } | undefined)?.libraryName ??
    settings[SETTING_KEYS.libbyLibraryName];
  const libraryError = (librarySaveFetcher.data as { libraryError?: string } | undefined)
    ?.libraryError;
  const librarySaved = (librarySaveFetcher.data as { librarySaved?: boolean } | undefined)
    ?.librarySaved;
  const catalogError = (catalogFetcher.data as { catalogError?: string } | undefined)?.catalogError;
  const catalogSaved = (catalogFetcher.data as { catalogSaved?: boolean } | undefined)
    ?.catalogSaved;
  const oreillySaved = (oreillyFetcher.data as { oreillySaved?: boolean } | undefined)
    ?.oreillySaved;
  const oreillyEnabledLive = (oreillyFetcher.data as { oreillyEnabled?: boolean } | undefined)
    ?.oreillyEnabled;
  const oreillyEnabledCurrent =
    oreillyEnabledLive ?? settings[SETTING_KEYS.oreillyEnabled] === "true";

  return (
    <div className="max-w-xl space-y-8">
      <h2 className="text-lg font-semibold text-gray-700">Settings</h2>

      {/* Libby / OverDrive */}
      <section className="bg-white rounded-lg border border-gray-200 px-5 py-5 space-y-4">
        <h3 className="text-base font-medium text-gray-900">Libby Library</h3>
        <p className="text-sm text-gray-500">
          Enter your library&apos;s OverDrive ID to enable Kindle ebook availability checking via
          Libby. Find your ID at{" "}
          <a
            href="https://libbyapp.com"
            target="_blank"
            rel="noreferrer"
            className="text-blue-600 hover:underline"
          >
            libbyapp.com
          </a>{" "}
          — open your library and look at the URL (e.g.{" "}
          <span className="font-mono text-xs bg-gray-100 px-1 rounded">
            libbyapp.com/library/spl
          </span>
          ).
        </p>

        {savedLibraryName && (
          <div className="rounded-md bg-blue-50 border border-blue-200 px-3 py-2 text-sm text-blue-800">
            <span className="font-medium">Current library:</span> {savedLibraryName}
          </div>
        )}

        <librarySaveFetcher.Form method="post" action="/settings" className="space-y-3">
          <input type="hidden" name="intent" value="save-library" />
          <div className="space-y-1">
            <label htmlFor="libraryId" className="block text-sm font-medium text-gray-700">
              Library ID
            </label>
            <input
              id="libraryId"
              name="libraryId"
              type="text"
              defaultValue={settings[SETTING_KEYS.libbyCollectionToken] ?? ""}
              placeholder="e.g. spl"
              autoComplete="off"
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          {libraryError && <p className="text-sm text-red-600">{libraryError}</p>}
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={librarySaveFetcher.state !== "idle"}
              className="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {librarySaveFetcher.state !== "idle" ? "Verifying…" : "Save"}
            </button>
            {librarySaved && <span className="text-sm text-green-600">Saved.</span>}
          </div>
        </librarySaveFetcher.Form>
      </section>

      {/* Library Catalog */}
      <section className="bg-white rounded-lg border border-gray-200 px-5 py-5 space-y-4">
        <h3 className="text-base font-medium text-gray-900">Library Catalog</h3>
        <p className="text-sm text-gray-500">
          Enter your library&apos;s BiblioCommons subdomain — the part before{" "}
          <span className="font-mono text-xs bg-gray-100 px-1 rounded">.bibliocommons.com</span> in
          your library catalog URL — to check physical availability and branch holdings.
        </p>

        <catalogFetcher.Form method="post" action="/settings" className="space-y-3">
          <input type="hidden" name="intent" value="save-catalog" />

          <div className="space-y-1">
            <label htmlFor="catalogSubdomain" className="block text-sm font-medium text-gray-700">
              BiblioCommons Subdomain
            </label>
            <input
              id="catalogSubdomain"
              name="catalogSubdomain"
              type="text"
              defaultValue={settings[SETTING_KEYS.catalogSubdomain] ?? ""}
              placeholder="e.g. seattle"
              autoComplete="off"
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {catalogError && <p className="text-sm text-red-600">{catalogError}</p>}
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={catalogFetcher.state !== "idle"}
              className="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {catalogFetcher.state !== "idle" ? "Verifying…" : "Save"}
            </button>
            {catalogSaved && <span className="text-sm text-green-600">Saved.</span>}
          </div>
        </catalogFetcher.Form>
      </section>

      {/* O'Reilly Learning */}
      <section className="bg-white rounded-lg border border-gray-200 px-5 py-5 space-y-4">
        <h3 className="text-base font-medium text-gray-900">O&apos;Reilly Learning</h3>
        <p className="text-sm text-gray-500">
          Enable to check whether books are available on O&apos;Reilly Learning. No credentials
          needed — if a book exists on the platform, any subscriber can read it immediately.
        </p>

        <oreillyFetcher.Form method="post" action="/settings" className="space-y-3">
          <input type="hidden" name="intent" value="save-oreilly" />
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              name="oreillyEnabled"
              value="true"
              defaultChecked={oreillyEnabledCurrent}
            />
            Enable O&apos;Reilly availability checking
          </label>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={oreillyFetcher.state !== "idle"}
              className="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {oreillyFetcher.state !== "idle" ? "Saving…" : "Save"}
            </button>
            {oreillySaved && <span className="text-sm text-green-600">Saved.</span>}
          </div>
        </oreillyFetcher.Form>
      </section>
    </div>
  );
}
