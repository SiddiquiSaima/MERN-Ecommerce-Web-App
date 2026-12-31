import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import { FaTrash } from "react-icons/fa";
import AdminSidebar from "../../../components/admin/AdminSidebar";
import PageMessage from "../../../components/page-message";
import { useFetch } from "../../../hooks/useFetch";
import { Coupon as CouponType } from "../../../types/models";
import { api, errorMessage } from "../../../utils/api";
import { rupees } from "../../../utils/format";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const NUMBERS = "1234567890";

const Coupon = () => {
  const { data, error, reload } = useFetch<{ coupons: CouponType[] }>(
    "/coupons"
  );

  const [size, setSize] = useState<number>(8);
  const [prefix, setPrefix] = useState<string>("");
  const [amount, setAmount] = useState<number>(100);
  const [includeNumbers, setIncludeNumbers] = useState<boolean>(true);
  const [includeCharacters, setIncludeCharacters] = useState<boolean>(true);

  const submitHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const characters =
      (includeCharacters ? LETTERS : "") + (includeNumbers ? NUMBERS : "");
    if (!characters) {
      toast.error("Please select at least one");
      return;
    }

    // Coupons are worth money, so use random numbers that can't be guessed.
    const random = crypto.getRandomValues(
      new Uint32Array(Math.max(0, size - prefix.length))
    );
    const code =
      prefix + Array.from(random, (n) => characters[n % characters.length]).join("");

    try {
      const { coupon } = await api<{ coupon: CouponType }>("/coupons", {
        method: "POST",
        body: { code, amount },
      });
      toast.success(`${coupon.code} created`);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const copyHandler = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success("Copied");
    } catch {
      toast.error("Couldn't copy the code");
    }
  };

  const deleteHandler = async ({ _id, code }: CouponType) => {
    if (!confirm(`Delete coupon ${code}?`)) return;
    try {
      await api(`/coupons/${_id}`, { method: "DELETE" });
      toast.success("Coupon deleted");
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div className="admin-container">
      <AdminSidebar />
      <main className="dashboard-app-container">
        <h1>Coupon</h1>
        <section>
          <form className="coupon-form" onSubmit={submitHandler}>
            <input
              type="text"
              aria-label="Text to include"
              placeholder="Text to include"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value.toUpperCase())}
              maxLength={size}
            />

            <input
              type="number"
              aria-label="Coupon length"
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              min={8}
              max={25}
            />

            <fieldset>
              <legend>Discount in ₹</legend>
              <input
                type="number"
                aria-label="Discount in rupees"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                min={1}
                required
              />
            </fieldset>

            <fieldset>
              <legend>Include</legend>
              <label>
                <input
                  type="checkbox"
                  checked={includeNumbers}
                  onChange={() => setIncludeNumbers((prev) => !prev)}
                />
                <span>Numbers</span>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={includeCharacters}
                  onChange={() => setIncludeCharacters((prev) => !prev)}
                />
                <span>Letters</span>
              </label>
            </fieldset>
            <button type="submit">Generate</button>
          </form>

          {data ? (
            <ul className="coupon-list">
              {data.coupons.map((i) => (
                <li key={i._id}>
                  <button title="Copy" onClick={() => copyHandler(i.code)}>
                    <code>{i.code}</code>
                  </button>
                  <span>{rupees(i.amount)} off</span>
                  <button
                    aria-label={`Delete ${i.code}`}
                    onClick={() => deleteHandler(i)}
                  >
                    <FaTrash />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <PageMessage error={error} />
          )}
        </section>
      </main>
    </div>
  );
};

export default Coupon;
