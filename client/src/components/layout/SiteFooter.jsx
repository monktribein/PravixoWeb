import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  FaInstagram,
  FaYoutube,
  FaFacebook,
  FaLinkedin,
} from "react-icons/fa";
import { PravixoLogo } from "@/components/common/PravixoLogo";
import spotlightImg from "@/assets/bauhaus/spotlight.png";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-[#111111]/15 dark:border-white/12 bg-[#F6ECE3] dark:bg-[#141414] text-[#111111] dark:text-[#FDFDFD]">
      {/* Decorative Bauhaus corner shapes + megaphone on pedestal matching reference */}
      <div className="pointer-events-none hidden md:block">
        {/* Top-right gold semi-circle */}
        <div className="absolute -right-12 -top-14 h-36 w-36 rounded-full bg-[#E89609]" />
        {/* Bottom-left crimson corner wave */}
        <div className="absolute -left-12 -bottom-16 h-32 w-44 rounded-tr-full bg-[#BC1224]" />

        {/* Left-edge Bauhaus spotlight illustration (mirrored so flat arch attaches flush to left side) */}
        <div className="absolute -left-5 bottom-[74px] w-48 lg:w-56 overflow-hidden">
          <img
            src={spotlightImg}
            alt=""
            style={{ clipPath: "polygon(30% 0%, 88% 0%, 88% 100%, 4% 100%)" }}
            className="w-full h-auto object-contain -scale-x-100 mix-blend-multiply dark:mix-blend-normal"
          />
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
          {/* Brand Column (with Bauhaus spotlight offset on desktop) */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.15 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-xs shrink-0 md:pl-32 lg:pl-36"
          >
            <Link to="/" className="inline-flex items-center group">
              <PravixoLogo className="h-7 w-auto transition-transform duration-300 group-hover:scale-105" />
            </Link>

            <p className="mt-3 font-editorial-italic text-base leading-snug text-[#2C2C2C] dark:text-white/80">
              Connecting brands and creators for meaningful collaborations.
            </p>

            <motion.div
              animate={{ scaleX: [0.45, 1.3, 0.45] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              className="my-4 h-[3px] w-10 origin-left bg-[#BC1224]"
            />

            <div className="flex items-center gap-2.5">
              <a
                href="https://www.instagram.com/pravixoofficial/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="rounded-full border border-[#111111]/60 dark:border-white/35 p-2 text-[#111111] dark:text-white transition-all duration-200 hover:border-[#BC1224] hover:text-[#BC1224] hover:scale-110"
              >
                <FaInstagram className="h-4 w-4" />
              </a>

              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="rounded-full border border-[#111111]/60 dark:border-white/35 p-2 text-[#111111] dark:text-white transition-all duration-200 hover:border-[#BC1224] hover:text-[#BC1224] hover:scale-110"
              >
                <FaYoutube className="h-4 w-4" />
              </a>

              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="rounded-full border border-[#111111]/60 dark:border-white/35 p-2 text-[#111111] dark:text-white transition-all duration-200 hover:border-[#BC1224] hover:text-[#BC1224] hover:scale-110"
              >
                <FaFacebook className="h-4 w-4" />
              </a>

              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="rounded-full border border-[#111111]/60 dark:border-white/35 p-2 text-[#111111] dark:text-white transition-all duration-200 hover:border-[#BC1224] hover:text-[#BC1224] hover:scale-110"
              >
                <FaLinkedin className="h-4 w-4" />
              </a>
            </div>
          </motion.div>

          {/* Nav Links columns separated by crisp vertical divider */}
          <div className="grid flex-1 grid-cols-2 gap-8 sm:grid-cols-4 md:gap-8 lg:gap-10 lg:border-l lg:border-[#111111]/25 dark:lg:border-white/15 lg:pl-10 text-left">
            {/* Platform */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.15 }}
              transition={{ duration: 0.55, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="inline-block mb-4">
                <h3 className="font-display text-xs font-extrabold tracking-[0.14em] uppercase text-[#111111] dark:text-white">
                  Platform
                </h3>
                <motion.div
                  animate={{ scaleX: [0.25, 1, 0.25] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                  className="mt-2 h-[2.5px] w-full origin-left bg-[#BC1224]"
                />
              </div>

              <div className="flex flex-col gap-2.5">
                <Link
                  to="/browse"
                  className="text-sm font-medium text-[#2C2C2C] dark:text-white/75 transition-colors hover:text-[#BC1224] hover:translate-x-0.5 duration-150 inline-block"
                >
                  Browse Creators
                </Link>
                <Link
                  to="/browse?role=brand"
                  className="text-sm font-medium text-[#2C2C2C] dark:text-white/75 transition-colors hover:text-[#BC1224] hover:translate-x-0.5 duration-150 inline-block"
                >
                  Featured Brands
                </Link>
                <Link
                  to="/addons"
                  className="text-sm font-medium text-[#2C2C2C] dark:text-white/75 transition-colors hover:text-[#BC1224] hover:translate-x-0.5 duration-150 inline-block"
                >
                  Addons
                </Link>
                <Link
                  to="/referrals"
                  className="text-sm font-medium text-[#2C2C2C] dark:text-white/75 transition-colors hover:text-[#BC1224] hover:translate-x-0.5 duration-150 inline-block"
                >
                  Referrals
                </Link>
              </div>
            </motion.div>

            {/* Discover */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.15 }}
              transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="inline-block mb-4">
                <h3 className="font-display text-xs font-extrabold tracking-[0.14em] uppercase text-[#111111] dark:text-white">
                  Discover
                </h3>
                <motion.div
                  animate={{ scaleX: [0.25, 1, 0.25] }}
                  transition={{ duration: 2.2, delay: 0.25, repeat: Infinity, ease: "easeInOut" }}
                  className="mt-2 h-[2.5px] w-full origin-left bg-[#BC1224]"
                />
              </div>

              <div className="flex flex-col gap-2.5">
                <Link
                  to="/reviews"
                  className="text-sm font-medium text-[#2C2C2C] dark:text-white/75 transition-colors hover:text-[#BC1224] hover:translate-x-0.5 duration-150 inline-block"
                >
                  Reviews
                </Link>
                <Link
                  to="/tips"
                  className="text-sm font-medium text-[#2C2C2C] dark:text-white/75 transition-colors hover:text-[#BC1224] hover:translate-x-0.5 duration-150 inline-block"
                >
                  Creator Tips
                </Link>
                <Link
                  to="/blog"
                  className="text-sm font-medium text-[#2C2C2C] dark:text-white/75 transition-colors hover:text-[#BC1224] hover:translate-x-0.5 duration-150 inline-block"
                >
                  Guides & Articles
                </Link>
                <Link
                  to="/collaborations"
                  className="text-sm font-medium text-[#2C2C2C] dark:text-white/75 transition-colors hover:text-[#BC1224] hover:translate-x-0.5 duration-150 inline-block"
                >
                  Collaborations
                </Link>
              </div>
            </motion.div>

            {/* Company */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.15 }}
              transition={{ duration: 0.55, delay: 0.19, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="inline-block mb-4">
                <h3 className="font-display text-xs font-extrabold tracking-[0.14em] uppercase text-[#111111] dark:text-white">
                  Company
                </h3>
                <motion.div
                  animate={{ scaleX: [0.25, 1, 0.25] }}
                  transition={{ duration: 2.2, delay: 0.5, repeat: Infinity, ease: "easeInOut" }}
                  className="mt-2 h-[2.5px] w-full origin-left bg-[#BC1224]"
                />
              </div>

              <div className="flex flex-col gap-2.5">
                <Link
                  to="/about"
                  className="text-sm font-medium text-[#2C2C2C] dark:text-white/75 transition-colors hover:text-[#BC1224] hover:translate-x-0.5 duration-150 inline-block"
                >
                  About
                </Link>
                <Link
                  to="/careers"
                  className="text-sm font-medium text-[#2C2C2C] dark:text-white/75 transition-colors hover:text-[#BC1224] hover:translate-x-0.5 duration-150 inline-block"
                >
                  Careers
                </Link>
                <Link
                  to="/blog"
                  className="text-sm font-medium text-[#2C2C2C] dark:text-white/75 transition-colors hover:text-[#BC1224] hover:translate-x-0.5 duration-150 inline-block"
                >
                  Blog
                </Link>
                <Link
                  to="/contact"
                  className="text-sm font-medium text-[#2C2C2C] dark:text-white/75 transition-colors hover:text-[#BC1224] hover:translate-x-0.5 duration-150 inline-block"
                >
                  Contact
                </Link>
              </div>
            </motion.div>

            {/* Support */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.15 }}
              transition={{ duration: 0.55, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="inline-block mb-4">
                <h3 className="font-display text-xs font-extrabold tracking-[0.14em] uppercase text-[#111111] dark:text-white">
                  Support
                </h3>
                <motion.div
                  animate={{ scaleX: [0.25, 1, 0.25] }}
                  transition={{ duration: 2.2, delay: 0.75, repeat: Infinity, ease: "easeInOut" }}
                  className="mt-2 h-[2.5px] w-full origin-left bg-[#BC1224]"
                />
              </div>

              <div className="flex flex-col gap-2.5">
                <Link
                  to="/help"
                  className="text-sm font-medium text-[#2C2C2C] dark:text-white/75 transition-colors hover:text-[#BC1224] hover:translate-x-0.5 duration-150 inline-block"
                >
                  Help Center
                </Link>
                <Link
                  to="/faq"
                  className="text-sm font-medium text-[#2C2C2C] dark:text-white/75 transition-colors hover:text-[#BC1224] hover:translate-x-0.5 duration-150 inline-block"
                >
                  FAQ
                </Link>
                <Link
                  to="/privacy"
                  className="text-sm font-medium text-[#2C2C2C] dark:text-white/75 transition-colors hover:text-[#BC1224] hover:translate-x-0.5 duration-150 inline-block"
                >
                  Privacy Policy
                </Link>
                <Link
                  to="/terms"
                  className="text-sm font-medium text-[#2C2C2C] dark:text-white/75 transition-colors hover:text-[#BC1224] hover:translate-x-0.5 duration-150 inline-block"
                >
                  Terms & Conditions
                </Link>
                <Link
                  to="/protection-info"
                  className="text-sm font-medium text-[#2C2C2C] dark:text-white/75 transition-colors hover:text-[#BC1224] hover:translate-x-0.5 duration-150 inline-block"
                >
                  Protection Info
                </Link>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 flex flex-col gap-4 border-t border-[#111111]/30 dark:border-white/15 pt-6 text-sm text-[#2C2C2C] dark:text-white/70 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-medium">
            © {new Date().getFullYear()} Pravixo. All rights reserved.
          </p>

          <div className="flex gap-6 font-medium">
            <Link to="/terms" className="hover:text-[#BC1224] transition-colors">
              Terms
            </Link>
            <Link to="/privacy" className="hover:text-[#BC1224] transition-colors">
              Privacy
            </Link>
            <Link to="/contact" className="hover:text-[#BC1224] transition-colors">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default SiteFooter;
