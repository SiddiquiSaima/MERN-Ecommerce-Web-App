import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="container">
    <h1>Page not found</h1>
    <Link to="/">Go back home</Link>
  </div>
);

export default NotFound;
