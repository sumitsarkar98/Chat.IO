import React, { useState } from "react";
import { Link } from "react-router-dom";
import { BsCheck2Circle } from "react-icons/bs";
import { HiMenu } from "react-icons/hi";
import { AiOutlineClose } from "react-icons/ai";

const Header = () => {
  const [openMenu, setOpenMenu] = useState(false);

  return (
    <div className="container header-container">
      <div className="row p-2 p-md-3 justify-content-between align-items-center">
        {/* LOGO */}
        <div className="col-6 col-lg-3 logo">
          <Link to="/">
            chat.i{" "}
            <span>
              <BsCheck2Circle />
            </span>
          </Link>
        </div>

        {/* DESKTOP MENU */}
        <div className="d-none d-lg-block col-lg-8">
          <nav>
            <ul className="list-unstyled m-0 d-flex justify-content-between align-items-center">
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <a href="#services">Services</a>
              </li>
              <li>
                <a href="#how-it-works">How it works?</a>
              </li>
              <li>
                <a href="#contacts">Contact us</a>
              </li>

              {/* CTA */}
              <li className="nav-cta">
                <button id="chat-btn" className="btn">
                  <Link to="/login">Chat Now</Link>
                </button>
              </li>
            </ul>
          </nav>
        </div>

        {/* MOBILE MENU ICON */}
        <div
          className="col-6 d-flex d-lg-none justify-content-end mobile-menu"
          onClick={() => setOpenMenu(true)}
        >
          <HiMenu />
        </div>

        {/* MOBILE MENU */}
        {openMenu && (
          <div className="col-8 p-3 mobile-nav">
            <nav>
              <ul className="list-unstyled d-flex flex-column gap-3">
                <li className="w-100 text-end">
                  <button onClick={() => setOpenMenu(false)} className="btn">
                    <AiOutlineClose className="fs-1" />
                  </button>
                </li>
                <li>
                  <Link to="/">Home</Link>
                </li>
                <li>
                  <Link to="/services">Services</Link>
                </li>
                <li>
                  <Link to="/how-it-works">How it works?</Link>
                </li>
                <li>
                  <Link to="/contact">Contact us</Link>
                </li>
                <li>
                  <Link to="/login">Chat Now</Link>
                </li>
              </ul>
            </nav>
          </div>
        )}
      </div>
    </div>
  );
};

export default Header;
