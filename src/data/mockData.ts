export const cafes = [
  {
    id: "cafe-1",
    name: "Cyber Arena",
    image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&q=80",
    address: "123 Gaming Street, Downtown",
    rating: 4.8,
    reviews: 324,
    priceRange: "$15-25/hr",
    totalSlots: 24,
    availableSlots: 8,
    hours: "24/7",
    contact: "+1 (555) 123-4567"
  },
  {
    id: "cafe-2",
    name: "Neon Nexus",
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&q=80",
    address: "456 Tech Avenue, City Center",
    rating: 4.6,
    reviews: 198,
    priceRange: "$12-20/hr",
    totalSlots: 18,
    availableSlots: 12,
    hours: "10:00 AM - 2:00 AM",
    contact: "+1 (555) 234-5678"
  },
  {
    id: "cafe-3",
    name: "Pixel Palace",
    image: "https://images.unsplash.com/photo-1552820728-8b83bb6b773f?w=800&q=80",
    address: "789 Esports Blvd, Midtown",
    rating: 4.9,
    reviews: 452,
    priceRange: "$18-30/hr",
    totalSlots: 32,
    availableSlots: 5,
    hours: "24/7",
    contact: "+1 (555) 345-6789"
  },
  {
    id: "cafe-4",
    name: "Virtual Vault",
    image: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=800&q=80",
    address: "321 VR Way, Tech District",
    rating: 4.7,
    reviews: 267,
    priceRange: "$20-35/hr",
    totalSlots: 16,
    availableSlots: 6,
    hours: "12:00 PM - 12:00 AM",
    contact: "+1 (555) 456-7890"
  },
  {
    id: "cafe-5",
    name: "Game Grid",
    image: "https://images.unsplash.com/photo-1556056504-5c7696c4c28d?w=800&q=80",
    address: "654 Battle Street, East Side",
    rating: 4.5,
    reviews: 189,
    priceRange: "$10-18/hr",
    totalSlots: 20,
    availableSlots: 15,
    hours: "9:00 AM - 11:00 PM",
    contact: "+1 (555) 567-8901"
  },
  {
    id: "cafe-6",
    name: "Digital Den",
    image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80",
    address: "987 Stream Lane, West End",
    rating: 4.8,
    reviews: 312,
    priceRange: "$16-24/hr",
    totalSlots: 28,
    availableSlots: 10,
    hours: "24/7",
    contact: "+1 (555) 678-9012"
  }
];

export const slots: Record<string, any[]> = {
  "cafe-1": [
    {
      id: "slot-1",
      name: "Station Alpha-01",
      type: "premium pc",
      status: "available",
      hourlyRate: 22,
      specs: {
        monitor: "27\" 240Hz",
        cpu: "AMD Ryzen 9",
        gpu: "RTX 4080",
        vr: false
      }
    },
    {
      id: "slot-2",
      name: "Station Alpha-02",
      type: "premium pc",
      status: "booked",
      hourlyRate: 22,
      specs: {
        monitor: "27\" 240Hz",
        cpu: "AMD Ryzen 9",
        gpu: "RTX 4080",
        vr: false
      }
    },
    {
      id: "slot-3",
      name: "VR Pod Beta-01",
      type: "vr station",
      status: "available",
      hourlyRate: 35,
      specs: {
        monitor: "Valve Index",
        cpu: "Intel i9-13900K",
        gpu: "RTX 4090",
        vr: true
      }
    },
    {
      id: "slot-4",
      name: "Station Gamma-01",
      type: "standard pc",
      status: "reserved",
      hourlyRate: 18,
      specs: {
        monitor: "24\" 144Hz",
        cpu: "AMD Ryzen 7",
        gpu: "RTX 4070",
        vr: false
      }
    },
    {
      id: "slot-5",
      name: "Station Gamma-02",
      type: "standard pc",
      status: "available",
      hourlyRate: 18,
      specs: {
        monitor: "24\" 144Hz",
        cpu: "AMD Ryzen 7",
        gpu: "RTX 4070",
        vr: false
      }
    },
    {
      id: "slot-6",
      name: "Station Delta-01",
      type: "streaming pc",
      status: "available",
      hourlyRate: 28,
      specs: {
        monitor: "32\" 4K",
        cpu: "Intel i9-14900K",
        gpu: "RTX 4080 Ti",
        vr: false
      }
    }
  ],
  "cafe-2": [
    {
      id: "slot-7",
      name: "Neon-01",
      type: "premium pc",
      status: "available",
      hourlyRate: 20,
      specs: {
        monitor: "27\" 165Hz",
        cpu: "AMD Ryzen 9",
        gpu: "RTX 4070 Ti",
        vr: false
      }
    },
    {
      id: "slot-8",
      name: "Neon-02",
      type: "premium pc",
      status: "available",
      hourlyRate: 20,
      specs: {
        monitor: "27\" 165Hz",
        cpu: "AMD Ryzen 9",
        gpu: "RTX 4070 Ti",
        vr: false
      }
    }
  ]
};
