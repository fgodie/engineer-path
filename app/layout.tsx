import type { Metadata } from 'next';
import { Chakra_Petch, Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import './workbench.css';
import './observatory.css';
import './flight-controls.css';
import './polish.css';
import './cyber.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const chakraPetch = Chakra_Petch({
  variable: '--font-cyber',
  weight: ['500', '600', '700'],
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const siteDescription = '从基础到进阶的网络与系统工程学习路线，全部课程、实验与自测以中英全文对照显示。 English and Chinese lessons, labs and quizzes.';
const siteUrl = 'https://fgodie.github.io/engineer-path/';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Engineer Path · 工程师学习手册',
  description: siteDescription,
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName: 'Engineer Path',
    title: 'Engineer Path · 工程师学习手册',
    description: siteDescription,
    locale: 'zh_CN',
    images: [{ url: `${siteUrl}og.jpg`, width: 1200, height: 630, alt: 'Engineer Path: a neon network map with packets moving between a PC, switch, router, ISP and servers' }],
  },
  twitter: { card: 'summary_large_image', title: 'Engineer Path · 工程师学习手册', description: siteDescription, images: [`${siteUrl}og.jpg`] },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${chakraPetch.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
