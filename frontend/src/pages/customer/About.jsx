import { Sparkles, Shield, Truck, HeartHandshake, Globe2, Store } from "lucide-react";

const highlights = [
  {
    icon: <Shield className="w-6 h-6" />,
    title: "Safe & Trusted",
    desc: "Quality-checked toys, secure checkout, and transparent policies for parents' peace of mind.",
  },
  {
    icon: <Truck className="w-6 h-6" />,
    title: "Fast Delivery",
    desc: "Reliable shipping with real-time status and hassle-free returns if something isn’t right.",
  },
  {
    icon: <HeartHandshake className="w-6 h-6" />,
    title: "Parent-First Support",
    desc: "Friendly support that helps you pick the right toy and resolves issues quickly.",
  },
  {
    icon: <Globe2 className="w-6 h-6" />,
    title: "Curated Collections",
    desc: "Themes, age ranges, and learning goals organized so you can shop with confidence.",
  },
];

const About = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 via-white to-blue-50 pb-20">
      <div className="container mx-auto px-4 pt-12">
        <div className="flex flex-col lg:flex-row items-start gap-10 lg:gap-16">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white shadow-sm rounded-full text-sm font-semibold text-pink-600">
              <Store className="w-4 h-4" />
              About Wonderland Toy Store
            </div>
            <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-900 leading-tight">
              We build joyful play experiences for curious minds.
            </h1>
            <p className="text-lg text-gray-700 leading-relaxed">
              Wonderland Toy Store is a curated marketplace for toys that spark imagination, creativity, and learning. From STEM kits to plush companions, we partner with trusted brands and creators to bring safe, engaging products to families everywhere. Our store is crafted with care: modern 3D visuals, smooth checkout, and personalized recommendations that respect your time.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {highlights.map((item) => (
                <div
                  key={item.title}
                  className="group flex items-start gap-3 p-4 bg-white/80 backdrop-blur rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition"
                >
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-pink-100 to-purple-100 text-purple-700 flex items-center justify-center">
                    {item.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{item.title}</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex-1 bg-white rounded-3xl shadow-xl border border-gray-100 p-8 relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-gradient-to-br from-pink-200 to-purple-200 rounded-full blur-3xl opacity-60" />
            <div className="absolute -bottom-20 -left-10 w-64 h-64 bg-gradient-to-br from-blue-200 to-cyan-200 rounded-full blur-3xl opacity-60" />
            <div className="relative space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-sm font-semibold">
                <Sparkles className="w-4 h-4" />
                Built for modern families
              </div>
              <h2 className="text-2xl font-display font-bold text-gray-900">
                What makes us different
              </h2>
              <ul className="space-y-4 text-gray-700 leading-relaxed">
                <li>
                  Thoughtful navigation with collections and search so you can find the right toy fast.
                </li>
                <li>
                  Secure authentication with JWT, protected carts/wishlists, and Stripe-backed payments.
                </li>
                <li>
                  Admin dashboard to keep inventory, orders, and promotions healthy and up to date.
                </li>
                <li>
                  Community features like reviews and wishlists to guide confident choices.
                </li>
              </ul>
              <div className="p-4 rounded-2xl bg-gradient-to-r from-gray-900 to-purple-900 text-white shadow-lg">
                <p className="text-lg font-semibold">"Play is learning in disguise."</p>
                <p className="text-sm text-gray-200 mt-2">
                  Our mission is to make that learning joyful, safe, and beautifully delivered.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
