import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'

const PAGES: Record<string, { title: string; content: Array<{ heading?: string; text: string }> }> = {
  privacy: {
    title: 'Privacy Policy',
    content: [
      { text: 'At FSHION HUB, we respect your privacy and are committed to protecting your personal information. This policy explains how we collect, use, and safeguard your data.' },
      { heading: 'Information We Collect', text: 'We collect information you provide when registering, placing orders, subscribing to our newsletter, or contacting us. This includes your name, email, phone number, delivery address, and payment details (processed securely via M-Pesa).' },
      { heading: 'How We Use Your Information', text: 'We use your information to process orders, deliver products, communicate about your purchases, improve our services, and send newsletter updates (only if you subscribed).' },
      { heading: 'Data Protection', text: 'Your data is stored securely on our servers and is never sold to third parties. Payment information is handled by Safaricom\'s Daraja API and is never stored on our systems.' },
      { heading: 'Your Rights', text: 'You may request access to, correction of, or deletion of your personal data at any time by contacting us via the Contact page.' },
      { heading: 'Contact', text: 'Questions about this policy? Reach us at hello@fshionhub.co.ke or visit our Contact page.' },
    ],
  },
  terms: {
    title: 'Terms of Service',
    content: [
      { text: 'Welcome to FSHION HUB. By using our website and services, you agree to the following terms and conditions.' },
      { heading: 'Products & Pricing', text: 'All prices are in Kenyan Shillings (KES) and include VAT where applicable. Product descriptions and images are for illustrative purposes. We reserve the right to correct pricing errors.' },
      { heading: 'Orders & Payments', text: 'Orders are confirmed only after successful M-Pesa payment via STK Push. We reserve the right to cancel orders due to stock unavailability, suspected fraud, or pricing errors. You will be notified and refunded in such cases.' },
      { heading: 'Delivery', text: 'Delivery is free on orders over KES 5,000 within Nanyuki and Laikipia County. Standard delivery is KES 500 and takes 1-3 business days.' },
      { heading: 'Returns', text: 'Returns are accepted within 7 days of delivery for unworn items in original packaging. See our Shipping & Returns page for details.' },
      { heading: 'Account Responsibility', text: 'You are responsible for maintaining the confidentiality of your account credentials and for all activities under your account.' },
    ],
  },
  shipping: {
    title: 'Shipping & Returns',
    content: [
      { heading: 'Delivery Areas', text: 'We currently deliver within Nanyuki and Laikipia County, Kenya. For deliveries outside this area, please contact us before placing an order.' },
      { heading: 'Delivery Fees', text: 'Delivery is FREE on orders over KES 5,000. For orders below KES 5,000, a flat fee of KES 500 applies.' },
      { heading: 'Delivery Times', text: 'Orders within Nanyuki town are typically delivered within 1-2 business days. Other areas in Laikipia County may take 2-3 business days. You will receive SMS updates on your order status.' },
      { heading: 'Returns', text: 'We accept returns within 7 days of delivery. Items must be unworn, unused, in original condition and packaging, with tags attached. Sale items are non-returnable.' },
      { heading: 'How to Return', text: 'Contact us via our Contact page with your order number and reason for return. Our team will arrange collection and process your refund via M-Pesa within 5-7 business days.' },
      { heading: 'Exchanges', text: 'Size exchanges are available for non-sale items within 7 days, subject to stock availability.' },
    ],
  },
}

export const InfoPage = () => {
  const { page } = useParams<{ page: string }>()
  const data = PAGES[page || 'privacy'] || PAGES.privacy

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="pt-24 pb-16">
        <div className="max-w-3xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-orange-600 mb-8"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Home
            </Link>
            <h1 className="font-display text-4xl font-bold text-black mb-10">
              {data.title}
            </h1>
            <div className="space-y-8">
              {data.content.map((section, i) => (
                <div key={i}>
                  {section.heading && (
                    <h2 className="text-xl font-bold text-black mb-3">
                      {section.heading}
                    </h2>
                  )}
                  <p className="text-gray-600 leading-relaxed">{section.text}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
