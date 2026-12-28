
export async function onRequestGet(context) {
  try {
    const year = Number(context.params.year);

    if (!Number.isInteger(year) || year < 2026 || year > 2100) {
      return Response.json(
        { error: "Nepodržana godina." },
        { status: 400 }
      );
    }

    const url = `https://api.vaktija.ba/vaktija/v1/93/${year}`;

    const response = await fetch(url);

    if (!response.ok) {
      return Response.json(
        { error: "Vaktija.ba trenutno ne vraća podatke." },
        { status: response.status }
      );
    }

    const data = await response.json();

    if (
      Number(data.id) !== 93 ||
      data.lokacija?.toLowerCase() !== "tuzla" ||
      Number(data.godina) !== year
    ) {
      return Response.json(
        { error: "Podaci nisu za Tuzlu." },
        { status: 502 }
      );
    }

    return Response.json(data);

  } catch (error) {
    console.error(error);

    return Response.json(
      { error: "Greška pri preuzimanju vaktije." },
      { status: 500 }
    );
  }
}
