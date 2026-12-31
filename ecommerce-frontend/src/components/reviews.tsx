import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import { FaStar, FaTrash } from "react-icons/fa";
import { useAuth } from "../context/auth-context";
import { useFetch } from "../hooks/useFetch";
import { Review } from "../types/models";
import { api, errorMessage } from "../utils/api";
import { shortDate } from "../utils/format";
import PageMessage from "./page-message";

type ReviewList = {
  reviews: Review[];
  average: number;
  count: number;
  canReview: boolean;
};

const STARS = [1, 2, 3, 4, 5];

const Stars = ({ rating }: { rating: number }) => (
  <span className="stars" role="img" aria-label={`${rating} out of 5 stars`}>
    {STARS.map((n) => (
      <FaStar key={n} className={n <= Math.round(rating) ? "filled" : ""} />
    ))}
  </span>
);

const Reviews = ({ productId }: { productId: string }) => {
  const path = `/products/${productId}/reviews`;
  const { data, error, reload } = useFetch<ReviewList>(path);
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  if (!data) return <PageMessage error={error} />;
  const { reviews, average, count, canReview } = data;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!rating) return toast.error("Please choose a star rating");
    setSaving(true);
    try {
      await api(path, { method: "PUT", body: { rating, comment } });
      toast.success("Review saved");
      setRating(0);
      setComment("");
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this review?")) return;
    try {
      await api(`${path}/${id}`, { method: "DELETE" });
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <section className="reviews">
      <h2>Reviews</h2>
      {count > 0 ? (
        <p>
          <Stars rating={average} /> {average.toFixed(1)} from {count}{" "}
          {count === 1 ? "review" : "reviews"}
        </p>
      ) : (
        <p>No reviews yet.</p>
      )}

      {user && canReview && (
        <form onSubmit={submit}>
          <fieldset>
            <legend>Your rating</legend>
            {STARS.map((n) => (
              <label key={n} className={n <= rating ? "filled" : ""}>
                <input
                  type="radio"
                  name="rating"
                  aria-label={`${n} ${n === 1 ? "star" : "stars"}`}
                  checked={rating === n}
                  onChange={() => setRating(n)}
                />
                <FaStar />
              </label>
            ))}
          </fieldset>
          <textarea
            aria-label="Your review"
            placeholder="What did you think of it? (optional)"
            maxLength={1000}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <button disabled={saving}>Save review</button>
        </form>
      )}

      <ul>
        {reviews.map((review) => (
          <li key={review._id}>
            <div>
              <Stars rating={review.rating} />
              <strong>{review.user?.name ?? "Customer"}</strong>
              <span>{shortDate(review.updatedAt)}</span>
              {user && (user.role === "admin" || user._id === review.user?._id) && (
                <button aria-label="Delete review" onClick={() => remove(review._id)}>
                  <FaTrash />
                </button>
              )}
            </div>
            {review.comment && <p>{review.comment}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Reviews;
