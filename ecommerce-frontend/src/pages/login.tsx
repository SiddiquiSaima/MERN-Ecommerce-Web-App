import { ChangeEvent, FormEvent, useState } from "react";
import toast from "react-hot-toast";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/auth-context";
import { User } from "../types/models";
import { api, errorMessage } from "../utils/api";

const Login = () => {
  const { user, setUser } = useAuth();
  const location = useLocation();
  const [isNew, setIsNew] = useState(false);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    gender: "",
    dob: "",
  });

  // Runs after logging in too, and goes back to the page that asked for it.
  if (user) return <Navigate to={location.state?.from ?? "/"} replace />;

  const changeHandler = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const submitHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSending(true);
    try {
      const { email, password } = form;
      const res = await api<{ user: User }>(
        isNew ? "/auth/register" : "/auth/login",
        { method: "POST", body: isNew ? form : { email, password } }
      );
      toast.success(`Welcome, ${res.user.name}`);
      setUser(res.user);
    } catch (err) {
      toast.error(errorMessage(err));
      setSending(false);
    }
  };

  return (
    <div className="login">
      <form onSubmit={submitHandler}>
        <h1 className="heading">{isNew ? "Create account" : "Login"}</h1>

        {isNew && (
          <div>
            <label htmlFor="name">Name</label>
            <input
              id="name"
              name="name"
              autoComplete="name"
              required
              value={form.name}
              onChange={changeHandler}
            />
          </div>
        )}

        <div>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={changeHandler}
          />
        </div>

        <div>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isNew ? "new-password" : "current-password"}
            minLength={isNew ? 8 : undefined}
            required
            value={form.password}
            onChange={changeHandler}
          />
        </div>

        {isNew && (
          <>
            <div>
              <label htmlFor="gender">Gender</label>
              <select
                id="gender"
                name="gender"
                required
                value={form.gender}
                onChange={changeHandler}
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="dob">Date of birth</label>
              <input
                id="dob"
                name="dob"
                type="date"
                max={new Date().toISOString().slice(0, 10)}
                required
                value={form.dob}
                onChange={changeHandler}
              />
            </div>
          </>
        )}

        <div>
          <button type="submit" disabled={sending}>
            {isNew ? "Create account" : "Login"}
          </button>
          <button
            type="button"
            className="switch-form"
            onClick={() => setIsNew((prev) => !prev)}
          >
            {isNew ? "I already have an account" : "Create a new account"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Login;
