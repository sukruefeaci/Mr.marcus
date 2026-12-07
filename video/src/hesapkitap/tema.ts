import {Easing, interpolate, spring} from 'remotion';
import {Fontlar} from '../fontlar';

/** Hesap Kitap marka paleti: koyu lacivert zemin, altın (kazanç), kırmızı (kayıp/maliyet), beyaz metin. */
export const R = {
  zemin: '#0A1A33',
  zemin2: '#10284D',
  zeminKoyu: '#06101F',
  panel: '#14305A',
  cizgi: 'rgba(255,255,255,0.10)',
  altin: '#F5B731',
  altinAcik: '#FFD36B',
  kirmizi: '#EF4B4B',
  beyaz: '#FFFFFF',
  soluk: '#9DB0CF',
  mavi: '#5B8DEF',
  turkuaz: '#3CC7B4',
} as const;

export const F = {
  baslik: Fontlar.baslik, // Oswald
  metin: Fontlar.sans, // Inter
  mono: Fontlar.mono,
};

export const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** 0→1 arası yumuşak giriş (saniye cinsinden). */
export const gir = (t: number, bas: number, sure = 0.45, ease = Easing.out(Easing.cubic)) =>
  interpolate(t, [bas, bas + sure], [0, 1], {...cl, easing: ease});

/** Hafif zıplamalı yay (saniye cinsinden). */
export const yay = (t: number, bas: number, fps: number, damping = 13) =>
  t < bas ? 0 : spring({frame: (t - bas) * fps, fps, config: {damping, stiffness: 140, mass: 0.8}});

/** Türkçe sayı biçimi: 4400 → "4.400", 5.5 → "5,5" */
export const sayi = (n: number, ondalik = 0) =>
  n.toLocaleString('tr-TR', {minimumFractionDigits: ondalik, maximumFractionDigits: ondalik});

export const tl = (n: number, ondalik = 0) => `${sayi(n, ondalik)} ₺`;
