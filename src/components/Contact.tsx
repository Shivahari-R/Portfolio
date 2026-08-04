import { config } from "../config";
import { FaGithub, FaLinkedin, FaInstagram } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import "./styles/Contact.css";

const Contact = () => {
  return (
    <footer className="sleek-footer" id="contact">
      <div className="footer-container">
        {/* Top Row */}
        <div className="footer-top">
          {/* Logo / Brand Name */}
          <div className="footer-brand">
            <h2>{config.developer.fullName}</h2>
          </div>

          {/* Navigation Links */}
          <div className="footer-nav-links">
            <a href="#about" data-cursor="disable">About</a>
            <a href="#what-i-do" data-cursor="disable">What I Do</a>
            <a href="#career" data-cursor="disable">Career</a>
            <a href="#work" data-cursor="disable">Work</a>
            <a href={`mailto:${config.contact.email}`} data-cursor="disable">Contact</a>
          </div>

          {/* Social Media Icons */}
          <div className="footer-social-icons">
            <a
              href={config.contact.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              data-cursor="disable"
            >
              <FaGithub />
            </a>
            <a
              href={config.contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              data-cursor="disable"
            >
              <FaLinkedin />
            </a>
            <a
              href={config.contact.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              data-cursor="disable"
            >
              <FaInstagram />
            </a>
            <a
              href={`mailto:${config.contact.email}`}
              aria-label="Email"
              data-cursor="disable"
            >
              <MdEmail />
            </a>
          </div>
        </div>

        {/* Bottom Row */}
        <div className="footer-bottom">
          <div className="footer-copyright">
            <span>© {new Date().getFullYear()} {config.developer.fullName}</span>
          </div>

          <div className="footer-secondary-links">
            <a href="#work" data-cursor="disable">Projects</a>
            <a href="#about" data-cursor="disable">Skills</a>
            <a href={`mailto:${config.contact.email}`} data-cursor="disable">Email Me</a>
            <a
              href={config.contact.github}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="disable"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Contact;
