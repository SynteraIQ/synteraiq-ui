import React from 'react';

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center py-20 px-4">
      <div className="w-full max-w-lg bg-white rounded-xl shadow-md p-10 border border-gray-100">
        <h1 className="text-3xl font-extrabold text-center mb-2">Contact</h1>
        <p className="text-center text-gray-600 mb-8 text-lg">We'd love to hear from you. Fill out the form and our team will get back to you soon.</p>
        <form className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input type="text" id="name" name="name" required className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#a259ff] text-base" />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" id="email" name="email" required className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#a259ff] text-base" />
          </div>
          <div>
            <label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-1">Company</label>
            <input type="text" id="company" name="company" className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#a259ff] text-base" />
          </div>
          <div>
            <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">Message</label>
            <textarea id="message" name="message" rows={5} required className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#a259ff] text-base resize-none" />
          </div>
          <button type="submit" className="w-full bg-black text-white py-3 rounded-full font-bold text-lg hover:bg-[#a259ff] transition-colors">Send Message</button>
        </form>
      </div>
    </main>
  );
} 