import React from "react";

const Footer = () => {
  return (
    <footer className="footer py-3 mt-5">
      <div className="container text-center">
        <p className="mb-0 text-muted">
          © {new Date().getFullYear()} <strong>chat.io</strong>. All rights
          reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
