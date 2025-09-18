export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-16">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:text-left">
          {/* Location */}
          <div>
            <h4 className="text-lg font-medium mb-4">Find us here</h4>
            <div className="w-full h-48 rounded-lg overflow-hidden border border-gray-600">
              <iframe
                src="https://maps.google.com/maps?width=100%25&amp;height=600&amp;hl=en&amp;q=RBC%20Tower,%20Marasi%20Dr,%20Business%20Bay,%20Dubai,%20UAE&amp;t=&amp;z=16&amp;ie=UTF8&amp;iwloc=B&amp;output=embed"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-medium mb-4">Contact</h4>
            <div className="space-y-3">
              <a
                href="tel:+971554358848"
                className="block w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition-colors duration-200 text-center"
              >
                Contact us
              </a>
              <a
                href="http://instagram.com/bakedealers"
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-medium py-2 px-6 rounded-lg transition-all duration-200 text-center"
              >
                Follow us on Instagram
              </a>
            </div>
          </div>

          {/* Order here */}
          <div>
            <h4 className="text-lg font-medium mb-4">Order here as well</h4>
            <div className="space-y-3">
              <a
                href="https://deliveroo.ae/menu/Dubai/downtown-canal/bake-dealers?geohash=thrr38pmr8bu"
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full bg-teal-600 hover:bg-teal-700 text-white font-medium py-2 px-6 rounded-lg transition-colors duration-200 text-center"
              >
                Deliveroo
              </a>
              <a
                href="https://www.talabat.com/uae/restaurant/758439/bake-dealers?aid=1252"
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full bg-orange-600 hover:bg-orange-700 text-white font-medium py-2 px-6 rounded-lg transition-colors duration-200 text-center"
              >
                Talabat
              </a>
              <a
                href="http://careem.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-6 rounded-lg transition-colors duration-200 text-center"
              >
                Careem
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
          <p>&copy; 2024 Bakedealers. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}