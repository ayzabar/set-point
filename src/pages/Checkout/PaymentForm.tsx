const cardLogos = [
  {
    alt: 'Visa',
    src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCkEzTa8znHrSSp17p-1YYktnEU6KTApL6v6cjqYQ5yf3PpapM0P5qN0nkmB61aZgg9myXOESPK8FOLxUVPjkwN3LIcETR25QM8KK_jzsxwBZSuh4U8lvypaKPnJXO42VJTdD_aoawg0nQ_NLfYVp021qPwQyBlvGT9eF_lWKiRAEn2a--anbjLpohrpoobYXM7X1cvMslzcO9iddyZiSSCVvsWc8JYNU-I1cZfsZIhY62Zabkv6fexvqs5e6YSZP8gdQr-Q3zNBPCQ',
  },
  {
    alt: 'Mastercard',
    src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB-FHzYNULhX0mi8Beu_O-EZ0dqFzLU1tUolUpwbuqxc7mN87sN7MbSduulw9p9reIox5eYO58KcCPlMqFBKhTJ5JYei1mAW4H_1VqLpfUlvGWV63xn5lbE93IUr4ESnA9cA49xqj9mScw35Y5IJIfzp2zhgZ1s0igKbmhF5sPy54_ZfMwFO9qdrJJmWGqQ894MrWVFPv-Tqp4D7fED6jL5GA19dmImQ4U7nE57XN1D9JELdXeEGwqh_kaeZjcl4LS_9SckPyEXFlIS',
  },
  {
    alt: 'Troy',
    src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD1Q37RYcu3FZWQIJqv2t-KZ3b8e0JPLdAfmvnXwqnEO3TUwMUoWIh2YChz7vUX1I3OJ6AqnF6JLPJZy7e89r7JnzFsKQ9vs13ivG2yTs8JSv6alD7CZMy194V4IqBKNu6L30R6YSKxUg3SDIMvZPB1XXFbK5fTPVp_LZTR5kU2RN8H5-zIJus5VaL4EYu_8JKKZUSr1QemRQ5-F0fpuGr61JuZf3uSKwY73-fCHILRlJ7BE9yOOn3XuxXWCt1Qsu5F23k8AlJNItmt',
  },
];

export function PaymentForm() {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-widest text-primary">
          01. Payment Method
        </h2>
        <div className="flex gap-2 opacity-60 grayscale">
          {cardLogos.map((logo) => (
            <img
              key={logo.alt}
              className="h-6 rounded"
              alt={logo.alt}
              src={logo.src}
            />
          ))}
        </div>
      </div>

      <div className="bg-surface-container-lowest p-8 rounded-xl sunlight-shadow space-y-6">
        {/* Cardholder Name */}
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase tracking-widest text-secondary">
            Cardholder Name
          </label>
          <input
            className="w-full bg-surface-container-lowest border-0 border-b-2 border-surface-container focus:border-tertiary-fixed focus:ring-0 px-0 py-2 text-lg font-medium placeholder:text-outline-variant"
            placeholder="ERIK TEN HAG"
            type="text"
          />
        </div>

        {/* Card Number */}
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase tracking-widest text-secondary">
            Card Number
          </label>
          <div className="relative">
            <input
              className="w-full bg-surface-container-lowest border-0 border-b-2 border-surface-container focus:border-tertiary-fixed focus:ring-0 px-0 py-2 text-lg font-medium placeholder:text-outline-variant tracking-widest"
              placeholder="0000 0000 0000 0000"
              type="text"
            />
            <span className="material-symbols-outlined absolute right-0 top-2 text-outline-variant">
              credit_card
            </span>
          </div>
        </div>

        {/* Expiry & CVV */}
        <div className="grid grid-cols-2 gap-8">
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-widest text-secondary">
              Expiry Date
            </label>
            <input
              className="w-full bg-surface-container-lowest border-0 border-b-2 border-surface-container focus:border-tertiary-fixed focus:ring-0 px-0 py-2 text-lg font-medium placeholder:text-outline-variant"
              placeholder="MM/YY"
              type="text"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-widest text-secondary">
              CVV
            </label>
            <div className="relative">
              <input
                className="w-full bg-surface-container-lowest border-0 border-b-2 border-surface-container focus:border-tertiary-fixed focus:ring-0 px-0 py-2 text-lg font-medium placeholder:text-outline-variant tracking-widest"
                placeholder="***"
                type="password"
              />
              <span className="material-symbols-outlined absolute right-0 top-2 text-outline-variant">
                help_outline
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
