import React from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";

import HeroImg from "../assets/chat-one.jpg";

import { BsCheck2Circle } from "react-icons/bs";
import { GrSend } from "react-icons/gr";
import { ImPointRight } from "react-icons/im";

import { HiOutlineChatBubbleLeftRight } from "react-icons/hi2";
import { MdGroups, MdSecurity, MdOutlineGroupWork } from "react-icons/md";
import { BsLightningCharge } from "react-icons/bs";
import { HiOutlineUserAdd } from "react-icons/hi";

const Landing = () => {
  const servicesData = [
    {
      icon: <HiOutlineChatBubbleLeftRight size={32} />,
      title: "Instant Messaging",
      description:
        "Chat in real time with lightning-fast message delivery and smooth conversations.",
    },
    {
      icon: <MdGroups size={32} />,
      title: "Group Chats",
      description:
        "Create groups, collaborate with teams, and stay connected effortlessly.",
    },
    {
      icon: <BsLightningCharge size={32} />,
      title: "Real-Time Updates",
      description:
        "Typing indicators, read receipts, and live online status updates.",
    },
    {
      icon: <MdSecurity size={32} />,
      title: "Secure Conversations",
      description:
        "Your messages are protected with modern security and privacy controls.",
    },
  ];
  const workingSteps = [
    {
      icon: <HiOutlineUserAdd size={32} />,
      title: "Create Your Account",
      description:
        "Sign up in seconds and personalize your profile to get started.",
    },
    {
      icon: <HiOutlineChatBubbleLeftRight size={32} />,
      title: "Start a Conversation",
      description:
        "Chat instantly with friends or teammates using real-time messaging.",
    },
    {
      icon: <MdOutlineGroupWork size={32} />,
      title: "Collaborate & Connect",
      description:
        "Create groups, share ideas, and stay connected effortlessly.",
    },
  ];

  return (
    <>
      <header>
        <Header />
      </header>
      <main>
        <div className="container">
          {/* -------------------------------------- LANDING ONE -------------------------------------- */}
          <section className="row justify-content-center hero">
            {/* hero-left */}
            <div className="hero-left col-12 col-lg-6 order-2 order-lg-1 p-3">
              <h1 className="display-1 text-start text-lg-end">
                Welcome to {""}
                <span>
                  chat.i <BsCheck2Circle />
                </span>
              </h1>
              <h2 className="mt-2 px-2 mt-md-4 text-start">
                Good vibes start with a message.
              </h2>
              <p className="px-2 text-start">
                Connect with friends and teams instantly. Real-time messaging,
                smooth experience, and privacy-first communication — all in one
                place.
              </p>
              <div className="ctas d-flex flex-wrap align-items-center justify-content-center justify-content-lg-between gap-2 mt-4">
                <button
                  id="convo-btn"
                  style={{
                    backgroundColor: "var(--primary-color)",
                  }}
                  className="fs-5"
                >
                  {" "}
                  <a className="text-white" href="/signup">
                    Start Conversation
                    <GrSend className="ms-2" />
                  </a>{" "}
                </button>
                <button id="learn-btn" className="fs-5 bg-white">
                  {" "}
                  <a
                    style={{
                      color: "var(--primary-color)",
                    }}
                    href="#"
                  >
                    Learn More
                    <ImPointRight className="ms-2" />
                  </a>{" "}
                </button>
              </div>
            </div>

            {/* hero-right */}
            <div className="hero-right col-12 col-lg-5 order-1 order-lg-2">
              <div className="hero-img-container w-100">
                <img className="smooth-slideIn" src={HeroImg} alt="hero-img" />
              </div>
            </div>
          </section>

          {/* -------------------------------------- LANDING TWO -------------------------------------- */}
          <section
            id="services"
            className="row services mt-lg-5 py-5 fade-in-up"
          >
            {/* heading */}
            <div className="services-heading col-12 text-center my-4">
              <h1 className="fw-semibold mb-1 mb-md-3">Services</h1>
              <p className="text-muted">
                Connect with friends and teams instantly. Real-time messaging.
              </p>
            </div>

            {/* service cards */}
            {servicesData.map((service, index) => (
              <div key={index} className="col-12 col-md-6 col-lg-3 mb-4 px-4">
                <div className="service-card h-100 p-4 text-center">
                  <div className="service-icon mb-3">{service.icon}</div>
                  <h5 className="fw-semibold">{service.title}</h5>
                  <p className="text-muted small">{service.description}</p>
                </div>
              </div>
            ))}
          </section>

          {/* -------------------------------------- LANDING THREE -------------------------------------- */}
          <section
            id="how-it-works"
            className="row working-guides mt-lg-5 py-5 fade-in-up"
          >
            {/* heading */}
            <div className="col-12 text-center mb-5">
              <h1 className="fw-semibold">How It Works</h1>
              <p className="text-muted">
                Simple steps to start meaningful conversations instantly.
              </p>
            </div>

            {/* steps */}
            {workingSteps.map((step, index) => (
              <div key={index} className="col-12 col-md-4 mb-4 px-4">
                <div className="working-card h-100 p-4 text-center position-relative">
                  <span className="step-count">{index + 1}</span>

                  <div className="working-icon mb-3">{step.icon}</div>
                  <h5 className="fw-semibold">{step.title}</h5>
                  <p className="text-muted small">{step.description}</p>
                </div>
              </div>
            ))}
          </section>
        </div>
      </main>
      <footer>
        <Footer />
      </footer>
    </>
  );
};

export default Landing;
