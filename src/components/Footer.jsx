import React from 'react'
import { Calendar, Globe, Instagram, Mail, MapPin, Phone, Youtube } from 'lucide-react'
import { COMPETITION_DATE_RANGE } from '../config/competitionConfig.js'

const quickLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About Campaign', href: '#about' },
  { label: 'Competitions', href: '#competitions' },
  { label: 'Prizes', href: '#prizes' },
  { label: 'Guidelines', href: '#guidelines' },
  { label: 'Register', href: '#register' },
  { label: 'Track Status', href: '/track' },
  { label: 'Admin Portal', href: '/admin' },
]

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-brand">
              <div className="footer-brand__logo-wrap">
                <img
                  src="/images/organisation-logo.jpg"
                  alt="Quran – Guide for Life Official Logo"
                  className="footer-brand__logo"
                />
              </div>
              <div>
                <div className="footer-brand__title">
                  Quran – Guide for Life
                </div>
                <span className="footer-brand__sub">
                  Discover Islam. Understand Its Message.
                </span>
              </div>
            </div>
            <p className="footer-tagline">
              An initiative built around authentic knowledge, respectful
              dialogue, and purposeful creativity.
            </p>
          </div>

          <div className="footer-col">
            <h4>Quick Links</h4>
            <ul className="footer-nav-list">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4>Contact</h4>
            <ul className="footer-contact-list">
              <li>
                <Mail size={16} />
                <span>contact@quranguideforlife.org</span>
              </li>
              <li>
                <Phone size={16} />
                <span>+91 00000 00000</span>
              </li>
              <li>
                <MapPin size={16} />
                <span>Tamil Nadu &amp; Puducherry</span>
              </li>
              <li>
                <Calendar size={16} />
                <span>{COMPETITION_DATE_RANGE}</span>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Connect</h4>
            <div className="footer-socials">
              <a
                href="#register"
                className="footer-social-link"
                aria-label="Instagram placeholder"
                title="Instagram"
              >
                <Instagram size={18} />
              </a>
              <a
                href="#register"
                className="footer-social-link"
                aria-label="YouTube placeholder"
                title="YouTube"
              >
                <Youtube size={18} />
              </a>
              <a
                href="#home"
                className="footer-social-link"
                aria-label="Official website placeholder"
                title="Website"
              >
                <Globe size={18} />
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Quran – Guide for Life. All rights
            reserved.
          </span>
          <span>Knowledge • Dialogue • Purposeful Creativity</span>
        </div>
      </div>
    </footer>
  )
}
