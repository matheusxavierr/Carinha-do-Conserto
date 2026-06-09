import ReviewsCarousel from "./ReviewsCarousel";

const fallbackReviews = [
  {
    author: "Vinicius Costa",
    rating: 5,
    text: "Serviço rápido, eficiente e com preço justo. Atendimento atencioso e transparente.",
    relativeTime: "Avaliação no Google",
  },
  {
    author: "Hamashi Br",
    rating: 5,
    text: "Bastante rápido e prático. O técnico conseguiu salvar meu celular. Recomendo muito!",
    relativeTime: "Avaliação no Google",
  },
  {
    author: "Igor Grams",
    rating: 5,
    text: "Meu iPhone estava com problema na tela e voltou perfeito. Atendimento ótimo.",
    relativeTime: "Avaliação no Google",
  },
];

async function getGoogleReviews() {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;
  if (!apiKey || !placeId) return null;

  try {
    const response = await fetch(
      `https://places.googleapis.com/v1/places/${placeId}?languageCode=pt-BR&regionCode=BR`,
      {
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask": "displayName,rating,userRatingCount,reviews,googleMapsUri",
        },
        next: { revalidate: 21600 },
      },
    );
    if (!response.ok) return null;

    const place = await response.json();
    return {
      rating: place.rating,
      total: place.userRatingCount,
      mapsUrl: place.googleMapsUri,
      reviews: (place.reviews ?? []).map((review) => ({
        author: review.authorAttribution?.displayName ?? "Cliente",
        authorUrl: review.authorAttribution?.uri,
        photoUrl: review.authorAttribution?.photoUri,
        rating: review.rating,
        text: review.text?.text ?? review.originalText?.text ?? "",
        relativeTime: review.relativePublishTimeDescription,
        reviewUrl: review.googleMapsUri,
      })),
    };
  } catch {
    return null;
  }
}

function Stars({ rating }) {
  return (
    <div className="stars" aria-label={`${rating} de 5 estrelas`}>
      {"★".repeat(Math.round(rating))}
      <span>{"★".repeat(5 - Math.round(rating))}</span>
    </div>
  );
}

export default async function GoogleReviews() {
  const googleData = await getGoogleReviews();
  const reviews = googleData?.reviews?.length ? googleData.reviews : fallbackReviews;

  return (
    <>
      <div className="google-rating">
        <div className="google-wordmark"><b>G</b><span>Google</span></div>
        <strong>{googleData?.rating?.toFixed(1) ?? "5.0"}</strong>
        <Stars rating={googleData?.rating ?? 5} />
        <small>{googleData?.total ? `${googleData.total} avaliações no Google` : "Avaliações de clientes no Google"}</small>
        {googleData?.mapsUrl && (
          <a href={googleData.mapsUrl} target="_blank" rel="noopener noreferrer">
            Ver todas ↗
          </a>
        )}
      </div>
      <ReviewsCarousel reviews={reviews} />
      <p className="google-attribution">Avaliações fornecidas pelo Google Places.</p>
    </>
  );
}
