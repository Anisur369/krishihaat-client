async function fetchBatches(searchParams) {
  const page = Math.max(1, Number(searchParams?.page) || 1);
  const limit = 9;

  const qs = new URLSearchParams();
  qs.set("status", "open");
  qs.set("page", String(page));
  qs.set("limit", String(limit));

  if (searchParams?.search) qs.set("search", String(searchParams.search));
  if (searchParams?.category) qs.set("category", String(searchParams.category));
  if (searchParams?.district) qs.set("district", String(searchParams.district));
  if (searchParams?.sort) qs.set("sort", String(searchParams.sort));

  try {
    const res = await fetch(`${API_BASE}/api/batches?${qs.toString()}`, {
      cache: "no-store",
    });
    console.log("hello world");

    if (!res.ok) {
      return {
        batches: [],
        total: 0,
        page,
        totalPages: 1,
        error: "Failed to load harvest batches from server.",
      };
    }

    const data = await res.json();
    const batches = Array.isArray(data)
      ? data
      : Array.isArray(data?.batches)
      ? data.batches
      : [];
    const total = Number(data?.total ?? batches.length);
    const totalPages = Math.max(
      1,
      Number(data?.totalPages) || Math.ceil(total / limit) || 1
    );
console.log("hello world")
    return { batches, total, page, totalPages, error: null };
  } catch {
    return {
      batches: [],
      total: 0,
      page,
      totalPages: 1,
      error: "Unable to reach the server at http://localhost:5000.",
    };
  }
}

export default fetchBatches;