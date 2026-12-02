'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Scan, Menu, X, ArrowUpRight } from 'lucide-react';
import styles from '../styles/Navbar.module.css';

export default function Navbar() {
  const pathname = usePathname();
  const isHomePage = pathname === '/';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [modelStatus, setModelStatus] = useState('checking'); // 'checking' | 'ready' | 'offline'

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Health check failed'))))
      .then((data) => {
        if (!active) return;
        setModelStatus(data?.model_loaded ? 'ready' : 'offline');
      })
      .catch(() => {
        if (!active) return;
        setModelStatus('offline');
      });
    return () => {
      active = false;
    };
  }, []);

  const closeMenu = () => setMobileMenuOpen(false);

  const navItems = [
    { label: 'Beranda', href: isHomePage ? '#home' : '/' },
    { label: 'Arsitektur', href: isHomePage ? '#arsitektur' : '/#arsitektur' },
    { label: 'Kategori', href: isHomePage ? '#kategori' : '/#kategori' },
    { label: 'Klasifikasi', href: '/classify', active: pathname === '/classify' },
  ];

  return (
    <header className={styles.navbar}>
      <div className={styles.navbarContent}>
        <div className={styles.brandGroup}>
          <Link href="/" className={styles.logo} onClick={closeMenu}>
            <span className={styles.logoMark}>
              <Scan size={18} strokeWidth={1.75} />
            </span>
            <span className={styles.logoText}>EcoScan</span>
          </Link>

          <div
            className={`${styles.statusBadge} ${
              modelStatus === 'ready'
                ? styles.statusReady
                : modelStatus === 'offline'
                  ? styles.statusOffline
                  : styles.statusChecking
            }`}
            title="Status inferensi model ONNX"
          >
            <span className={styles.statusDot} />
            <span className={styles.statusText}>
              {modelStatus === 'ready'
                ? 'ONNX Live (Serverless)'
                : modelStatus === 'offline'
                  ? 'Model Offline'
                  : 'Checking ONNX...'}
            </span>
          </div>
        </div>

        <nav className={styles.navLinks} aria-label="Navigasi utama">
          {navItems.map((item) =>
            item.href.startsWith('#') ? (
              <a key={item.label} href={item.href} className={styles.navLink}>
                {item.label}
              </a>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                className={`${styles.navLink} ${item.active ? styles.navLinkActive : ''}`}
              >
                {item.label}
              </Link>
            )
          )}
          <Link href="/classify" className={styles.ctaButton}>
            <span>Mulai Pindai</span>
            <ArrowUpRight size={15} strokeWidth={1.75} />
          </Link>
        </nav>

        <button
          type="button"
          className={styles.mobileMenuButton}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? (
            <X size={20} strokeWidth={1.75} />
          ) : (
            <Menu size={20} strokeWidth={1.75} />
          )}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className={styles.mobileMenu}>
          {navItems.map((item) =>
            item.href.startsWith('#') ? (
              <a
                key={item.label}
                href={item.href}
                className={styles.mobileNavLink}
                onClick={closeMenu}
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                className={`${styles.mobileNavLink} ${
                  item.active ? styles.mobileNavLinkActive : ''
                }`}
                onClick={closeMenu}
              >
                {item.label}
              </Link>
            )
          )}
          <Link href="/classify" className={styles.mobileCtaButton} onClick={closeMenu}>
            <span>Mulai Pindai</span>
            <ArrowUpRight size={16} strokeWidth={1.75} />
          </Link>
        </div>
      )}
    </header>
  );
}
