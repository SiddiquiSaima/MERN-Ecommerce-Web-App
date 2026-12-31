import Loader from "./loader";

// Shown in place of content that hasn't loaded yet, or failed to.
const PageMessage = ({ error }: { error: string }) =>
  error ? <p className="page-message red">{error}</p> : <Loader />;

export default PageMessage;
