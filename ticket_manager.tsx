import React, { useEffect, useState, useRef } from "react";
import "./ticket_manager.css";

// Declare global types for external libraries
declare global {
  interface Window {
    flatpickr: any;
    bootstrap: any;
    Swal?: any;
  }
}

interface Ticket {
  time: number;
  price: number;
  name: string;
  rating: string;
  ratingCount: string;
  type: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  departureStation: string;
  arrivalStation: string;
  seatsAvailable: string;
  licensePlate: string;
  discount: boolean;
  vip: boolean;
  image: string;
  date?: string;
}

const cityDisplayMap: { [key: string]: string } = {
  hanoi: "Hà Nội",
  danang: "Đà Nẵng",
  hochimin: "Hồ Chí Minh",
  "Hải Phòng": "Hải Phòng",
  "Hà Nội": "Hà Nội",
  "Đà Nẵng": "Đà Nẵng",
  "Hồ Chí Minh": "Hồ Chí Minh",
  "Mộc Châu": "Mộc Châu",
  "Bắc Ninh": "Bắc Ninh",
};

const TicketManager: React.FC = () => {
  const [departurePoint, setDeparturePoint] = useState<string>("");
  const [destinationPoint, setDestinationPoint] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [filteredTickets, setFilteredTickets] = useState<Ticket[]>([]);
  const [hourSort, setHourSort] = useState<string>("hour");
  const [priceSort, setPriceSort] = useState<string>("price");
  const [discountFilter, setDiscountFilter] = useState<boolean>(false);
  const [vipFilter, setVipFilter] = useState<boolean>(false);
  const [departureTimeFilter, setDepartureTimeFilter] = useState<number>(0);
  const [priceRangeFilter, setPriceRangeFilter] = useState<number>(0);
  const [companySearch, setCompanySearch] = useState<string>("");
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [expandedTickets, setExpandedTickets] = useState<Set<number>>(new Set());
  const [activeTabs, setActiveTabs] = useState<{ [key: number]: string }>({});

  // Modal states - Ví dụ
  const [showConfirmBooking, setShowConfirmBooking] = useState<boolean>(false);
  const [showPaymentMethod, setShowPaymentMethod] = useState<boolean>(false);
  const [showSuccessModal, setShowSuccessModal] = useState<boolean>(false);

  const [, setSelectedTicket] = useState<Ticket | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>("");
  const [bookingData, setBookingData] = useState<any>(null);
  const [searchImageError, setSearchImageError] = useState<boolean>(false);
  const [bannerImageError, setBannerImageError] = useState<boolean>(false);

  const datepickerRef = useRef<HTMLInputElement>(null);
  const flatpickrInstance = useRef<any>(null);

  // Initialize default tickets
  useEffect(() => {
    // Kiểm tra và xóa dữ liệu cũ nếu thiếu licensePlate
    const existingTickets = localStorage.getItem("tickets");
    if (existingTickets) {
      try {
        const tickets = JSON.parse(existingTickets);
        if (tickets.length > 0 && !tickets[0].licensePlate) {
          // Dữ liệu cũ, xóa để tự động tạo lại
          localStorage.removeItem("tickets");
        }
      } catch {
        // Nếu parse lỗi, xóa và tạo lại
        localStorage.removeItem("tickets");
      }
    }
    
    if (!localStorage.getItem("tickets")) {
      const defaultTickets: Ticket[] = [
        {
          time: 21,
          price: 250000,
          name: "Xuân Tráng Limousine",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Limousine 9 chỗ",
          departureTime: "21:00",
          arrivalTime: "22:30",
          duration: "1h30'",
          departureStation: "Hà Nội",
          arrivalStation: "Mộc Châu",
          seatsAvailable: "9 Chỗ Trống",
          licensePlate: "29A-12345",
          discount: true,
          vip: true,
          image: "https://limody.vn/wp-content/uploads/2020/04/xe-xuan-trang-limousine-1.jpg"
        },
        {
          time: 13,
          price: 250000,
          name: "Xuân Tráng Limousine",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Limousine 9 chỗ",
          departureTime: "13:15",
          arrivalTime: "17:15",
          duration: "4h00'",
          departureStation: "Hà Nội",
          arrivalStation: "Mộc Châu",
          seatsAvailable: "9 Chỗ Trống",
          licensePlate: "29A-12345",
          discount: true,
          vip: true,
          image: "https://limody.vn/wp-content/uploads/2020/04/xe-xuan-trang-limousine-1.jpg"
        },
        {
          time: 15,
          price: 250000,
          name: "Xuân Tráng Limousine",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Limousine 9 chỗ",
          departureTime: "15:00",
          arrivalTime: "19:00",
          duration: "4h00'",
          departureStation: "Hà Nội",
          arrivalStation: "Mộc Châu",
          seatsAvailable: "9 Chỗ Trống",
          licensePlate: "29A-12345",
          discount: true,
          vip: true,
          image: "https://limody.vn/wp-content/uploads/2020/04/xe-xuan-trang-limousine-1.jpg"
        },
        {
          time: 21,
          price: 250000,
          name: "Xuân Tráng Limousine",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Limousine 9 chỗ",
          departureTime: "21:00",
          arrivalTime: "22:30",
          duration: "1h30'",
          departureStation: "Mộc Châu",
          arrivalStation: "Hà Nội",
          seatsAvailable: "9 Chỗ Trống",
          licensePlate: "29A-12345",
          discount: true,
          vip: true,
          image: "https://limody.vn/wp-content/uploads/2020/04/xe-xuan-trang-limousine-1.jpg"
        },
        {
          time: 13,
          price: 250000,
          name: "Xuân Tráng Limousine",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Limousine 9 chỗ",
          departureTime: "13:15",
          arrivalTime: "17:15",
          duration: "4h00'",
          departureStation: "Mộc Châu",
          arrivalStation: "Hà Nội",
          seatsAvailable: "9 Chỗ Trống",
          licensePlate: "29A-12345",
          discount: true,
          vip: true,
          image: "https://limody.vn/wp-content/uploads/2020/04/xe-xuan-trang-limousine-1.jpg"
        },
        {
          time: 15,
          price: 250000,
          name: "Xuân Tráng Limousine",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Limousine 9 chỗ",
          departureTime: "15:00",
          arrivalTime: "19:00",
          duration: "4h00'",
          departureStation: "Mộc Châu",
          arrivalStation: "Hà Nội",
          seatsAvailable: "9 Chỗ Trống",
          licensePlate: "29A-12345",
          discount: true,
          vip: true,
          image: "https://limody.vn/wp-content/uploads/2020/04/xe-xuan-trang-limousine-1.jpg"
        },
        {
          time: 15,
          price: 300000,
          name: "Vip Phương Huy Luxury",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Limousine 9 chỗ",
          departureTime: "15:00",
          arrivalTime: "16:30",
          duration: "1h30'",
          departureStation: "Hà Nội",
          arrivalStation: "Hải Phòng",
          seatsAvailable: "9 Chỗ Trống",
          licensePlate: "30A-22222",
          discount: false,
          vip: true,
          image: "https://vivutoday.com/wp-content/uploads/2024/07/NX-VIP-PHUONG-HUY-1.jpg"
        },
        {
          time: 17,
          price: 300000,
          name: "Vip Phương Huy Luxury",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Limousine 9 chỗ",
          departureTime: "17:00",
          arrivalTime: "19:30",
          duration: "1h30'",
          departureStation: "Hà Nội",
          arrivalStation: "Hải Phòng",
          seatsAvailable: "9 Chỗ Trống",
          licensePlate: "30A-22222",
          discount: false,
          vip: true,
          image: "https://vivutoday.com/wp-content/uploads/2024/07/NX-VIP-PHUONG-HUY-1.jpg"
        },
        {
          time: 9,
          price: 300000,
          name: "Vip Phương Huy Luxury",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Limousine 9 chỗ",
          departureTime: "09:00",
          arrivalTime: "10:30",
          duration: "1h30'",
          departureStation: "Hà Nội",
          arrivalStation: "Hải Phòng",
          seatsAvailable: "9 Chỗ Trống",
          licensePlate: "30A-22222",
          discount: false,
          vip: true,
          image: "https://vivutoday.com/wp-content/uploads/2024/07/NX-VIP-PHUONG-HUY-1.jpg"
        },
        {
          time: 15,
          price: 300000,
          name: "Vip Phương Huy Luxury",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Limousine 9 chỗ",
          departureTime: "15:00",
          arrivalTime: "16:30",
          duration: "1h30'",
          departureStation: "Hải Phòng",
          arrivalStation: "Hà Nội",
          seatsAvailable: "9 Chỗ Trống",
          licensePlate: "30A-22222",
          discount: false,
          vip: true,
          image: "https://vivutoday.com/wp-content/uploads/2024/07/NX-VIP-PHUONG-HUY-1.jpg"
        },
        {
          time: 17,
          price: 300000,
          name: "Vip Phương Huy Luxury",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Limousine 9 chỗ",
          departureTime: "17:00",
          arrivalTime: "19:30",
          duration: "1h30'",
          departureStation: "Hải Phòng",
          arrivalStation: "Hà Nội",
          seatsAvailable: "9 Chỗ Trống",
          licensePlate: "30A-22222",
          discount: false,
          vip: true,
          image: "https://vivutoday.com/wp-content/uploads/2024/07/NX-VIP-PHUONG-HUY-1.jpg"
        },
        {
          time: 9,
          price: 300000,
          name: "Vip Phương Huy Luxury",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Limousine 9 chỗ",
          departureTime: "09:00",
          arrivalTime: "10:30",
          duration: "1h30'",
          departureStation: "Hải Phòng",
          arrivalStation: "Hà Nội",
          seatsAvailable: "9 Chỗ Trống",
          licensePlate: "30A-22222",
          discount: false,
          vip: true,
          image: "https://vivutoday.com/wp-content/uploads/2024/07/NX-VIP-PHUONG-HUY-1.jpg"
        },
        {
          time: 21,
          price: 450000,
          name: "Nhà xe Camel Travel",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Xe 40 chỗ",
          departureTime: "21:00",
          arrivalTime: "22:30",
          duration: "1h30'",
          departureStation: "Hà Nội",
          arrivalStation: "Đà Nẵng",
          seatsAvailable: "20 Chỗ Trống",
          licensePlate: "29B-67890",
          discount: false,
          vip: true,
          image: "https://vivutoday.com/wp-content/uploads/2024/05/NX-CAMEL-TRAVEL-1.jpg"
        },
        {
          time: 14,
          price: 450000,
          name: "Nhà xe Camel Travel",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Xe 40 chỗ",
          departureTime: "14:00",
          arrivalTime: "15:30",
          duration: "1h30'",
          departureStation: "Hà Nội",
          arrivalStation: "Đà Nẵng",
          seatsAvailable: "20 Chỗ Trống",
          licensePlate: "29B-67890",
          discount: false,
          vip: true,
          image: "https://vivutoday.com/wp-content/uploads/2024/05/NX-CAMEL-TRAVEL-1.jpg"
        },
        {
          time: 7,
          price: 450000,
          name: "Nhà xe Camel Travel",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Xe 40 chỗ",
          departureTime: "07:00",
          arrivalTime: "08:30",
          duration: "1h30'",
          departureStation: "Hà Nội",
          arrivalStation: "Đà Nẵng",
          seatsAvailable: "20 Chỗ Trống",
          licensePlate: "29B-67890",
          discount: false,
          vip: true,
          image: "https://vivutoday.com/wp-content/uploads/2024/05/NX-CAMEL-TRAVEL-1.jpg"
        },
        {
          time: 21,
          price: 450000,
          name: "Nhà xe Camel Travel",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Xe 40 chỗ",
          departureTime: "21:00",
          arrivalTime: "22:30",
          duration: "1h30'",
          departureStation: "Đà Nẵng",
          arrivalStation: "Hà Nội",
          seatsAvailable: "20 Chỗ Trống",
          licensePlate: "29B-67890",
          discount: false,
          vip: true,
          image: "https://vivutoday.com/wp-content/uploads/2024/05/NX-CAMEL-TRAVEL-1.jpg"
        },
        {
          time: 14,
          price: 450000,
          name: "Nhà xe Camel Travel",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Xe 40 chỗ",
          departureTime: "14:00",
          arrivalTime: "15:30",
          duration: "1h30'",
          departureStation: "Đà Nẵng",
          arrivalStation: "Hà Nội",
          seatsAvailable: "20 Chỗ Trống",
          licensePlate: "29B-67890",
          discount: false,
          vip: true,
          image: "https://vivutoday.com/wp-content/uploads/2024/05/NX-CAMEL-TRAVEL-1.jpg"
        },
        {
          time: 7,
          price: 450000,
          name: "Nhà xe Camel Travel",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Xe 40 chỗ",
          departureTime: "07:00",
          arrivalTime: "08:30",
          duration: "1h30'",
          departureStation: "Đà Nẵng",
          arrivalStation: "Hà Nội",
          seatsAvailable: "20 Chỗ Trống",
          licensePlate: "29B-67890",
          discount: false,
          vip: true,
          image: "https://vivutoday.com/wp-content/uploads/2024/05/NX-CAMEL-TRAVEL-1.jpg"
        },
        {
          time: 8,
          price: 300000,
          name: "Xe A Ba",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Xe 40 chỗ",
          departureTime: "08:00",
          arrivalTime: "10:00",
          duration: "2h00'",
          departureStation: "Hà Nội",
          arrivalStation: "Hồ Chí Minh",
          seatsAvailable: "9 Chỗ Trống",
          licensePlate: "51A-33333",
          discount: false,
          vip: true,
          image: "https://vivutoday.com/wp-content/uploads/2023/08/nha-xe-a-ba.jpg"
        },
        {
          time: 10,
          price: 300000,
          name: "Xe A Ba",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Xe 40 chỗ",
          departureTime: "10:00",
          arrivalTime: "12:00",
          duration: "2h00'",
          departureStation: "Hà Nội",
          arrivalStation: "Hồ Chí Minh",
          seatsAvailable: "9 Chỗ Trống",
          licensePlate: "51A-33333",
          discount: false,
          vip: true,
          image: "https://vivutoday.com/wp-content/uploads/2023/08/nha-xe-a-ba.jpg"
        },
        {
          time: 15,
          price: 300000,
          name: "Xe A Ba",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Xe 40 chỗ",
          departureTime: "15:00",
          arrivalTime: "17:00",
          duration: "2h00'",
          departureStation: "Hà Nội",
          arrivalStation: "Hồ Chí Minh",
          seatsAvailable: "9 Chỗ Trống",
          licensePlate: "51A-33333",
          discount: false,
          vip: true,
          image: "https://vivutoday.com/wp-content/uploads/2023/08/nha-xe-a-ba.jpg"
        },
        {
          time: 8,
          price: 300000,
          name: "Xe A Ba",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Xe 40 chỗ",
          departureTime: "08:00",
          arrivalTime: "10:00",
          duration: "2h00'",
          departureStation: "Hồ Chí Minh",
          arrivalStation: "Hà Nội",
          seatsAvailable: "9 Chỗ Trống",
          licensePlate: "51A-33333",
          discount: false,
          vip: true,
          image: "https://vivutoday.com/wp-content/uploads/2023/08/nha-xe-a-ba.jpg"
        },
        {
          time: 10,
          price: 300000,
          name: "Xe A Ba",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Xe 40 chỗ",
          departureTime: "10:00",
          arrivalTime: "12:00",
          duration: "2h00'",
          departureStation: "Hồ Chí Minh",
          arrivalStation: "Hà Nội",
          seatsAvailable: "9 Chỗ Trống",
          licensePlate: "51A-33333",
          discount: false,
          vip: true,
          image: "https://vivutoday.com/wp-content/uploads/2023/08/nha-xe-a-ba.jpg"
        },
        {
          time: 15,
          price: 300000,
          name: "Xe A Ba",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Xe 40 chỗ",
          departureTime: "15:00",
          arrivalTime: "17:00",
          duration: "2h00'",
          departureStation: "Hồ Chí Minh",
          arrivalStation: "Hà Nội",
          seatsAvailable: "9 Chỗ Trống",
          licensePlate: "51A-33333",
          discount: false,
          vip: true,
          image: "https://vivutoday.com/wp-content/uploads/2023/08/nha-xe-a-ba.jpg"
        },
        {
          time: 12,
          price: 250000,
          name: "Xe Phú Quý",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Xe 40 chỗ",
          departureTime: "12:00",
          arrivalTime: "14:00",
          duration: "2h00'",
          departureStation: "Bắc Ninh",
          arrivalStation: "Hà Nội",
          seatsAvailable: "19 Chỗ Trống",
          licensePlate: "29C-11111",
          discount: false,
          vip: true,
          image: "https://vivutoday.com/wp-content/uploads/2023/08/NX-PHU-QUY-2.jpg"
        },
        {
          time: 22,
          price: 250000,
          name: "Xe Phú Quý",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Xe 40 chỗ",
          departureTime: "22:00",
          arrivalTime: "24:00",
          duration: "2h00'",
          departureStation: "Bắc Ninh",
          arrivalStation: "Hà Nội",
          seatsAvailable: "19 Chỗ Trống",
          licensePlate: "29C-11111",
          discount: false,
          vip: true,
          image: "https://vivutoday.com/wp-content/uploads/2023/08/NX-PHU-QUY-2.jpg"
        },
        {
          time: 8,
          price: 250000,
          name: "Xe Phú Quý",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Xe 40 chỗ",
          departureTime: "08:00",
          arrivalTime: "10:00",
          duration: "2h00'",
          departureStation: "Bắc Ninh",
          arrivalStation: "Hà Nội",
          seatsAvailable: "19 Chỗ Trống",
          licensePlate: "29C-11111",
          discount: false,
          vip: true,
          image: "https://vivutoday.com/wp-content/uploads/2023/08/NX-PHU-QUY-2.jpg"
        },
        {
          time: 12,
          price: 250000,
          name: "Xe Phú Quý",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Xe 40 chỗ",
          departureTime: "12:00",
          arrivalTime: "14:00",
          duration: "2h00'",
          departureStation: "Hà Nội",
          arrivalStation: "Bắc Ninh",
          seatsAvailable: "19 Chỗ Trống",
          licensePlate: "29C-11111",
          discount: false,
          vip: true,
          image: "https://vivutoday.com/wp-content/uploads/2023/08/NX-PHU-QUY-2.jpg"
        },
        {
          time: 22,
          price: 250000,
          name: "Xe Phú Quý",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Xe 40 chỗ",
          departureTime: "22:00",
          arrivalTime: "24:00",
          duration: "2h00'",
          departureStation: "Hà Nội",
          arrivalStation: "Bắc Ninh",
          seatsAvailable: "19 Chỗ Trống",
          licensePlate: "29C-11111",
          discount: false,
          vip: true,
          image: "https://vivutoday.com/wp-content/uploads/2023/08/NX-PHU-QUY-2.jpg"
        },
        {
          time: 8,
          price: 250000,
          name: "Xe Phú Quý",
          rating: "4.5",
          ratingCount: "• 21 Đánh giá",
          type: "Xe 40 chỗ",
          departureTime: "08:00",
          arrivalTime: "10:00",
          duration: "2h00'",
          departureStation: "Hà Nội",
          arrivalStation: "Bắc Ninh",
          seatsAvailable: "19 Chỗ Trống",
          licensePlate: "29C-11111",
          discount: false,
          vip: true,
          image: "https://vivutoday.com/wp-content/uploads/2023/08/NX-PHU-QUY-2.jpg"
        },
      ];
      localStorage.setItem("tickets", JSON.stringify(defaultTickets));
    }

    const storedTickets = JSON.parse(localStorage.getItem("tickets") || "[]");
    setTickets(storedTickets);
    
    // Load from localStorage
    const from = localStorage.getItem("from") || "";
    const to = localStorage.getItem("to") || "";
    const date = localStorage.getItem("date") || "";

    setDeparturePoint(from);
    setDestinationPoint(to);
    setSelectedDate(date);
    
    // Khởi tạo filteredTickets: nếu có from/to thì filter, không thì hiển thị tất cả
    if (from && to) {
      const displayFrom = cityDisplayMap[from] || from;
      const displayTo = cityDisplayMap[to] || to;
      const initialFiltered = storedTickets.filter((ticket: Ticket) => 
        ticket.departureStation === displayFrom && ticket.arrivalStation === displayTo
      );
      setFilteredTickets(initialFiltered);
    } else {
      setFilteredTickets(storedTickets);
    }
  }, []);

  // Initialize Flatpickr
  useEffect(() => {
    if (datepickerRef.current && window.flatpickr) {
      flatpickrInstance.current = window.flatpickr(datepickerRef.current, {
        minDate: "today",
        dateFormat: "d-m-Y",
        onChange: (_selectedDates: Date[], dateStr: string) => {
          setSelectedDate(dateStr);
          localStorage.setItem("date", dateStr);
        }
      });
    }

    return () => {
      if (flatpickrInstance.current) {
        flatpickrInstance.current.destroy();
      }
    };
  }, []);

  const handleNavClick = (text: string) => {
    let targetPage: string;
    switch (text) {
      case "TRANG CHỦ":
        targetPage = "../html/homePage.html";
        break;
      case "GIỚI THIỆU":
        targetPage = "../html/Tittle.html";
        break;
      case "THÔNG TIN NHÀ XE":
        targetPage = "../html/garage.html";
        break;
      case "BẾN XE":
        targetPage = "../html/bus-station.html";
        break;
      case "TUYẾN ĐƯỜNG":
        targetPage = "../html/route.html";
        break;
      case "KIỂM TRA VÉ":
        targetPage = "../html/check_ticket.html";
        break;
      default:
        targetPage = "../html/index.html";
    }
    window.location.href = targetPage;
  };

  const handleDeparturePointChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setDeparturePoint(value);
    localStorage.setItem("from", value);
  };

  const handleDestinationPointChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setDestinationPoint(value);
    localStorage.setItem("to", value);
  };

  const handleFindBus = () => {
    if (!departurePoint || !destinationPoint || !selectedDate) {
      window.Swal?.fire({
        icon: "error",
        title: "Lỗi",
        text: "Vui lòng chọn điểm khởi hành, điểm đến và ngày đi!",
        confirmButtonColor: "#3085d6",
      });
      return;
    }

    if (departurePoint === destinationPoint) {
      window.Swal?.fire({
        icon: "error",
        title: "Lỗi",
        text: "Điểm khởi hành và điểm đến không được trùng nhau!",
        confirmButtonColor: "#3085d6",
      });
      return;
    }

    localStorage.setItem("from", departurePoint);
    localStorage.setItem("to", destinationPoint);
    localStorage.setItem("date", selectedDate);

    filterTickets();
  };

  const filterTickets = () => {
    // Nếu chưa có tickets, không filter
    if (tickets.length === 0) {
      setFilteredTickets([]);
      return;
    }

    let filtered = [...tickets];

    const from = localStorage.getItem("from");
    const to = localStorage.getItem("to");

    // Chỉ filter theo from/to nếu cả hai đều có giá trị
    // Nếu không có from/to, hiển thị tất cả tickets
    if (from && to) {
      filtered = filtered.filter(ticket => {
        const displayFrom = cityDisplayMap[from] || from;
        const displayTo = cityDisplayMap[to] || to;
        return ticket.departureStation === displayFrom && ticket.arrivalStation === displayTo;
      });
    }
    // Nếu không có from hoặc to, giữ nguyên tất cả tickets

    // Áp dụng các filter khác
    if (discountFilter) {
      filtered = filtered.filter(ticket => ticket.discount);
    }

    if (vipFilter) {
      filtered = filtered.filter(ticket => ticket.vip);
    }

    if (departureTimeFilter > 0) {
      filtered = filtered.filter(ticket => ticket.time >= departureTimeFilter);
    }

    if (priceRangeFilter > 0) {
      filtered = filtered.filter(ticket => ticket.price >= priceRangeFilter);
    }

    if (selectedCompanies.length > 0) {
      filtered = filtered.filter(ticket => selectedCompanies.includes(ticket.name));
    }

    setFilteredTickets(filtered);
    sortTickets(filtered);
  };

  const sortTickets = (ticketsToSort: Ticket[] = filteredTickets) => {
    const sorted = [...ticketsToSort];

    if (hourSort === "earliest") {
      sorted.sort((a, b) => a.time - b.time);
    } else if (hourSort === "latest") {
      sorted.sort((a, b) => b.time - a.time);
    }

    if (priceSort === "low") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (priceSort === "high") {
      sorted.sort((a, b) => b.price - a.price);
    }

    setFilteredTickets(sorted);
  };

  useEffect(() => {
    // Chỉ filter khi đã có tickets
    if (tickets.length > 0) {
      filterTickets();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [discountFilter, vipFilter, departureTimeFilter, priceRangeFilter, selectedCompanies, hourSort, priceSort, tickets]);

  const updateTimeLabel = (value: number) => {
    const hours = Math.floor(value);
    const minutes = Math.round((value - hours) * 60);
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
  };

  const updatePriceLabel = (value: number) => {
    return value.toLocaleString("vi-VN");
  };

  const handleTimeSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setDepartureTimeFilter(value);
  };

  const handlePriceSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setPriceRangeFilter(value);
  };

  const handleCompanyCheckboxChange = (companyName: string, checked: boolean) => {
    if (checked) {
      setSelectedCompanies([...selectedCompanies, companyName]);
    } else {
      setSelectedCompanies(selectedCompanies.filter(c => c !== companyName));
    }
  };

  const resetFilters = () => {
    setDiscountFilter(false);
    setVipFilter(false);
    setDepartureTimeFilter(0);
    setPriceRangeFilter(0);
    setCompanySearch("");
    setSelectedCompanies([]);
    setHourSort("hour");
    setPriceSort("price");
  };

  const toggleDetails = (index: number) => {
    const newExpanded = new Set(expandedTickets);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedTickets(newExpanded);
  };

  const showTab = (index: number, sectionClass: string) => {
    setActiveTabs({ ...activeTabs, [index]: sectionClass });
  };

  const handleBookTicket = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    localStorage.setItem("ticketPrice", ticket.price.toString());
    localStorage.setItem("from", ticket.departureStation);
    localStorage.setItem("to", ticket.arrivalStation);
    localStorage.setItem("date", selectedDate || "");
    setShowConfirmBooking(true);
  };

  const handleConfirmBooking = () => {
    setShowConfirmBooking(false);
    setShowPaymentMethod(true);
  };

  const handleConfirmPaymentMethod = () => {
    if (!paymentMethod) {
      window.Swal?.fire({
        icon: "error",
        title: "Lỗi",
        text: "Vui lòng chọn phương thức thanh toán!",
        confirmButtonColor: "#3085d6",
      });
      return;
    }

    // Ví dụ: Đơn giản hóa - chỉ hiển thị modal thành công
    const ticketPrice = localStorage.getItem("ticketPrice") || "100000";
    const from = localStorage.getItem("from") || "Chưa xác định";
    const to = localStorage.getItem("to") || "Chưa xác định";
    const date = localStorage.getItem("date") || "Chưa xác định";
    
    const ticketId = `TICKET${Math.floor(Math.random() * 10000).toString().padStart(4, "0")}`;
    
    setBookingData({
      ticketId,
      phone: "0912345678", // Ví dụ
      price: parseInt(ticketPrice),
      from,
      to,
      date,
      paymentMethod,
    });

    setShowPaymentMethod(false);
    setShowSuccessModal(true);
  };

  const getPaymentMethodLabel = (method: string) => {
    switch (method) {
      case "qr_code":
        return "Mã QR";
      case "credit_card":
        return "Thẻ tín dụng";
      case "bank_transfer":
        return "Chuyển khoản ngân hàng";
      case "at_bus_company":
        return "Thanh toán tại nhà xe";
      default:
        return method;
    }
  };

  const routeTitle = () => {
    const from = departurePoint || localStorage.getItem("from") || "Điểm Khởi Hành";
    const to = destinationPoint || localStorage.getItem("to") || "Điểm Đến";
    const displayFrom = cityDisplayMap[from] || from;
    const displayTo = cityDisplayMap[to] || to;
    return `${displayFrom} Đến ${displayTo}`;
  };

  const getUniqueCompanies = () => {
    const companies = new Set(tickets.map(t => t.name));
    return Array.from(companies).filter(company =>
      company.toLowerCase().includes(companySearch.toLowerCase())
    );
  };

  return (
    <>
      <header>
        <div className="background">
          <div className="top-bar">
            <div>
              <i className="fa-solid fa-bus-simple" style={{ color: "#ffffff" }}></i> Hệ thống Đặt vé Xe Toàn Quốc
            </div>
            <div className="contact">
              <i className="fa-solid fa-envelope" style={{ color: "#ffffff" }}></i>
              info.vivutoday@gmail.com |
              <i className="fa-solid fa-phone" style={{ color: "#ffffff" }}></i> 1900 0152
            </div>
          </div>
        </div>
        <div className="navba">
          <div style={{ width: "20%" }}>
            <img src="/assets/images/logoxin.png" alt="" className="logo" />
          </div>
          <div className="nav-links">
            <ul>
              <li className="this-page" onClick={() => handleNavClick("TRANG CHỦ")}>TRANG CHỦ</li>
              <li onClick={() => handleNavClick("GIỚI THIỆU")}>GIỚI THIỆU</li>
              <li onClick={() => handleNavClick("THÔNG TIN NHÀ XE")}>THÔNG TIN NHÀ XE</li>
              <li onClick={() => handleNavClick("BẾN XE")}>BẾN XE</li>
              <li onClick={() => handleNavClick("TUYẾN ĐƯỜNG")}>TUYẾN ĐƯỜNG</li>
              <li onClick={() => handleNavClick("KIỂM TRA VÉ")}>KIỂM TRA VÉ</li>
            </ul>
          </div>
          <div style={{ width: "15%" }}>
            <div className="search-icon desktop-search">
              <a href=""><i className="fa-solid fa-magnifying-glass" style={{ color: "#ffffff" }}></i></a>
            </div>
          </div>
        </div>
      </header>

      <div className="content">
        <h1 id="route-title">{routeTitle()}</h1>
        <div className="nooooooooo">
          <div className="departure_point">
            <label htmlFor="departure_point_select">Điểm Khởi Hành</label>
            <select id="departure_point_select" value={departurePoint} onChange={handleDeparturePointChange}>
              <option value="" disabled>Chọn Điểm Khởi Hành</option>
              <optgroup label="Tỉnh - Thành Phố">
                <option value="Hà Nội">Hà Nội</option>
                <option value="Hải Phòng">Hải Phòng</option>
                <option value="Bắc Ninh">Bắc Ninh</option>
                <option value="Mộc Châu">Mộc Châu</option>
                <option value="Hồ Chí Minh">Hồ Chí Minh</option>
                <option value="Đà Nẵng">Đà Nẵng</option>
              </optgroup>
            </select>
          </div>
          <div className="destination_point">
            <label htmlFor="destination_point_select">Điểm Đến</label>
            <select id="destination_point_select" value={destinationPoint} onChange={handleDestinationPointChange}>
              <option value="" disabled>Chọn Điểm Đến</option>
              <optgroup label="Tỉnh - Thành Phố"></optgroup>
              <option value="Hà Nội">Hà Nội</option>
              <option value="Đà Nẵng">Đà Nẵng</option>
              <option value="Hồ Chí Minh">Hồ Chí Minh</option>
              <option value="Hải Phòng">Hải Phòng</option>
              <option value="Mộc Châu">Mộc Châu</option>
              <option value="Bắc Ninh">Bắc Ninh</option>
            </select>
          </div>
          <div className="departure_date" tabIndex={0} aria-label="Ngày Khởi Hành">
            <strong>Ngày Khởi Hành</strong>
            <div className="icon-text">
              <i className="fas fa-calendar-alt" aria-hidden="true"></i>
              <input
                ref={datepickerRef}
                id="datepicker"
                type="text"
                placeholder="Chọn Ngày Khởi Hành"
                value={selectedDate}
                readOnly
              />
            </div>
          </div>
          <div className="find_a_ride">
            <button id="findBusBtn" onClick={handleFindBus}>
              {!searchImageError ? (
                <img 
                  src="/img/search.png" 
                  alt="search" 
                  onError={() => setSearchImageError(true)}
                />
              ) : (
                <i className="fa-solid fa-magnifying-glass" style={{ color: "#ffffff" }}></i>
              )}
              <p className="find-bus">TÌM CHUYẾN XE</p>
            </button>
          </div>
        </div>
      </div>

      <div className="arrange">
        <b>Sắp xếp theo tuyến đường</b>
        <select name="hour" id="hour" value={hourSort} onChange={(e) => { setHourSort(e.target.value); }}>
          <option value="hour">Giờ đi</option>
          <option value="earliest">Sớm nhất</option>
          <option value="latest">Muộn nhất</option>
        </select>
        <select name="price" id="price" value={priceSort} onChange={(e) => { setPriceSort(e.target.value); }}>
          <option value="price">Mức giá</option>
          <option value="low">Thấp nhất</option>
          <option value="high">Cao nhất</option>
        </select>
      </div>

      <div className="list_of_trips">
        <div className="filter-text">Bộ lọc</div>
        <div className="filter-container">
          <div className="filter-section">
            <h3 className="filter-heading">Tiêu chí phổ biến</h3>
            <div className="checkbox-item">
              <input
                type="checkbox"
                id="discount"
                checked={discountFilter}
                onChange={(e) => setDiscountFilter(e.target.checked)}
              />
              <label htmlFor="discount">Chuyến giảm giá <span className="option-count">(0)</span></label>
            </div>
            <div className="checkbox-item">
              <input
                type="checkbox"
                id="vip"
                checked={vipFilter}
                onChange={(e) => setVipFilter(e.target.checked)}
              />
              <label htmlFor="vip">Xe VIP Limousine <span className="option-count">(0)</span></label>
            </div>
          </div>

          <div className="filter-section">
            <h3 className="filter-heading">Giờ đi</h3>
            <div className="slider-container">
              <input
                type="range"
                min="0"
                max="24"
                value={departureTimeFilter}
                className="slider"
                id="departure-time"
                onChange={handleTimeSliderChange}
              />
              <div className="slider-labels">
                <span>{departureTimeFilter > 0 ? updateTimeLabel(departureTimeFilter) : "00:00"}</span>
                <span>23:59</span>
              </div>
            </div>
          </div>

          <div className="filter-section">
            <h3 className="filter-heading">Giá vé</h3>
            <div className="slider-container">
              <input
                type="range"
                min="0"
                max="2000000"
                value={priceRangeFilter}
                className="slider"
                id="price-range"
                onChange={handlePriceSliderChange}
              />
              <div className="slider-labels">
                <span>{priceRangeFilter > 0 ? updatePriceLabel(priceRangeFilter) : "0"}</span>
                <span>2.000.000</span>
              </div>
            </div>
          </div>

          <div className="filter-section">
            <h3 className="filter-heading">Nhà xe</h3>
            <input
              type="text"
              className="search-box"
              id="company-search"
              placeholder="Tìm nhà xe"
              value={companySearch}
              onChange={(e) => setCompanySearch(e.target.value)}
            />

            {getUniqueCompanies().map((company, idx) => (
              <div key={idx} className="checkbox-item">
                <input
                  type="checkbox"
                  id={`company-${idx}`}
                  checked={selectedCompanies.includes(company)}
                  onChange={(e) => handleCompanyCheckboxChange(company, e.target.checked)}
                />
                <label htmlFor={`company-${idx}`}>{company}</label>
              </div>
            ))}
          </div>

          <button className="reset-button" onClick={resetFilters}>
            Xóa đã chọn
          </button>
        </div>
        <div className="tickets-container">
          {filteredTickets.length === 0 && tickets.length > 0 ? (
            <div style={{ 
              padding: "40px", 
              textAlign: "center", 
              color: "#666",
              fontSize: "16px"
            }}>
              Không tìm thấy chuyến xe phù hợp. Vui lòng thử lại với bộ lọc khác.
            </div>
          ) : filteredTickets.length === 0 && tickets.length === 0 ? (
            <div style={{ 
              padding: "40px", 
              textAlign: "center", 
              color: "#666",
              fontSize: "16px"
            }}>
              Đang tải dữ liệu...
            </div>
          ) : (
            filteredTickets.map((ticket, index) => (
            <div key={index} className="ticket-card">
              <div className="ticket-details">
                <div className="ticket-header">
                  <h2 className="ticket-name">{ticket.name}</h2>
                  <div className="rating">
                    <span className="star-icon">★</span>
                    {4.5}
                  </div>
                </div>
                <div className="ticket-type">{ticket.licensePlate}</div>
                <div className="journey-info">
                  <div className="time">{ticket.departureTime}</div>
                </div>
                <div className="stations">
                  <div className="station">{ticket.departureStation}</div>
                  <div className="divider">-</div>
                  <div className="station">{ticket.arrivalStation}</div>
                </div>
                <div className="information">
                  <div className="note">
                    *Thuộc chuyến {ticket.departureTime} {ticket.date || selectedDate || "20-11-2024"} {ticket.departureStation} - {ticket.arrivalStation}
                  </div>
                  <a className="info-link" onClick={() => toggleDetails(index)}>Thông tin chi tiết</a>
                </div>
                <div className={`ticket-details-expanded ${expandedTickets.has(index) ? 'active' : ''}`}>
                  <div className="tabs">
                    <div 
                      className={`tab ${activeTabs[index] === 'image-section' ? 'active' : ''}`}
                      onClick={() => showTab(index, 'image-section')}
                    >
                      Hình ảnh
                    </div>
                    <div 
                      className={`tab ${activeTabs[index] === 'cancel-policy' || !activeTabs[index] ? 'active' : ''}`}
                      onClick={() => showTab(index, 'cancel-policy')}
                    >
                      Phí hủy
                    </div>
                  </div>
                  <div className={`image-section ${activeTabs[index] === 'image-section' ? 'active' : ''}`}>
                    <img 
                      src={ticket.image || "https://via.placeholder.com/353x220"} 
                      alt="Hình ảnh xe" 
                      width="353px" 
                      height="220px" 
                    />
                  </div>
                  <div className={`cancel-policy ${activeTabs[index] === 'cancel-policy' || !activeTabs[index] ? 'active' : ''}`}>
                    <table className="policy-table">
                      <tbody>
                        <tr>
                          <th>Hủy từ</th>
                          <th>Đến trước</th>
                          <th>Phí hủy</th>
                        </tr>
                        <tr>
                          <td>Sau khi đặt</td>
                          <td>06:45<br />25/11/2024</td>
                          <td>0%<br />giá trị đơn hàng</td>
                        </tr>
                        <tr>
                          <td>06:45<br />25/11/2024</td>
                          <td>Giờ khởi hành</td>
                          <td>100%<br />giá trị đơn hàng</td>
                        </tr>
                      </tbody>
                    </table>
                    <div className="policy-note">
                      <div style={{ fontWeight: "bold", marginBottom: "6px" }}>Ghi chú:</div>
                      Phí hủy sẽ được tính trên giá gốc, không giảm trừ khuyến mãi hoặc giảm giá; đồng thời không vượt quá số tiền quý khách đã thanh toán.
                    </div>
                  </div>
                </div>
              </div>
              <div className="price-section">
                <div className="gia">
                  <div className="price-label">
                    Từ <span className="price">{ticket.price.toLocaleString("vi-VN")}</span><span className="currency"> đ</span>
                  </div>
                </div>
                <button 
                  className="book-button" 
                  onClick={() => handleBookTicket(ticket)}
                >
                  <span className="ticket-icon"><img src="/img/Vector.png" alt="ticket" /></span>
                  Chọn xe
                </button>
              </div>
            </div>
          )))}
        </div>
      </div>

      {/* Modal Xác Nhận Đặt Vé - Ví dụ cải thiện */}
      {showConfirmBooking && (
        <>
          <div className="modal fade show" style={{ display: 'block', zIndex: 1055 }} id="confirmBookingModal" tabIndex={-1} aria-labelledby="confirmBookingModalLabel" aria-hidden="false">
            <div className="modal-dialog">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title" id="confirmBookingModalLabel">Xác nhận đặt vé</h5>
                  <button type="button" className="btn-close" onClick={() => setShowConfirmBooking(false)} aria-label="Close"></button>
                </div>
                <div className="modal-body">
                  <p>Bạn có chắc chắn muốn đặt vé không?</p>
                  <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '5px', marginTop: '15px' }}>
                    <p style={{ margin: '5px 0' }}><strong>Thông tin vé:</strong></p>
                    <p style={{ margin: '5px 0' }}>Điểm đi: {localStorage.getItem("from") || "Chưa chọn"}</p>
                    <p style={{ margin: '5px 0' }}>Điểm đến: {localStorage.getItem("to") || "Chưa chọn"}</p>
                    <p style={{ margin: '5px 0' }}>Ngày đi: {selectedDate || localStorage.getItem("date") || "Chưa chọn"}</p>
                    <p style={{ margin: '5px 0' }}>Giá: {localStorage.getItem("ticketPrice") ? parseInt(localStorage.getItem("ticketPrice") || "0").toLocaleString("vi-VN") + " đ" : "Chưa có"}</p>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowConfirmBooking(false)}>Hủy</button>
                  <button type="button" className="btn btn-primary" onClick={handleConfirmBooking}>Xác nhận</button>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show" style={{ display: 'block', zIndex: 1050 }}></div>
        </>
      )}

      {/* Modal Chọn Phương Thức Thanh Toán */}
      {showPaymentMethod && (
        <div className="modal fade show" style={{ display: 'block' }} id="paymentMethodModal" tabIndex={-1} aria-labelledby="paymentMethodModalLabel" aria-hidden="false">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title" id="paymentMethodModalLabel">Chọn phương thức thanh toán</h5>
                <button type="button" className="btn-close" onClick={() => setShowPaymentMethod(false)} aria-label="Close"></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label htmlFor="paymentMethod" className="form-label">Phương thức thanh toán</label>
                  <select className="form-select" id="paymentMethod" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                    <option value="qr_code">Mã QR</option>
                    <option value="credit_card">Thẻ tín dụng</option>
                    <option value="bank_transfer">Chuyển khoản ngân hàng</option>
                    <option value="at_bus_company">Thanh toán tại nhà xe</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowPaymentMethod(false)}>Hủy</button>
                <button type="button" className="btn btn-primary" onClick={handleConfirmPaymentMethod}>Tiếp tục</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Thanh Toán Thành Công - Ví dụ */}
      {showSuccessModal && bookingData && (
        <>
          <div className="modal fade show" style={{ display: 'block', zIndex: 1055 }} id="successModal" tabIndex={-1} aria-labelledby="successModalLabel" aria-hidden="false">
            <div className="modal-dialog">
              <div className="modal-content">
                <div className="modal-header" style={{ backgroundColor: '#d4edda', borderColor: '#c3e6cb' }}>
                  <h5 className="modal-title" id="successModalLabel" style={{ color: '#155724' }}>✅ Thanh toán thành công</h5>
                  <button type="button" className="btn-close" onClick={() => setShowSuccessModal(false)} aria-label="Close"></button>
                </div>
                <div className="modal-body">
                  <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                    <div style={{ fontSize: '64px', marginBottom: '10px' }}>🎉</div>
                    <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#155724' }}>Chúc mừng! Đặt vé của bạn đã được xử lý.</p>
                  </div>
                  <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '5px' }}>
                    <p style={{ margin: '5px 0' }}><strong>Mã vé:</strong> <span id="successTicketId" style={{ color: '#007bff', fontWeight: 'bold', fontSize: '16px' }}>{bookingData.ticketId}</span></p>
                    <p style={{ margin: '5px 0' }}><strong>Số điện thoại:</strong> <span id="successPhone">{bookingData.phone}</span></p>
                    <p style={{ margin: '5px 0' }}><strong>Điểm đi:</strong> <span id="successFrom">{bookingData.from}</span></p>
                    <p style={{ margin: '5px 0' }}><strong>Điểm đến:</strong> <span id="successTo">{bookingData.to}</span></p>
                    <p style={{ margin: '5px 0' }}><strong>Ngày đi:</strong> <span id="successDate">{bookingData.date}</span></p>
                    <p style={{ margin: '5px 0' }}><strong>Số tiền:</strong> <span id="successAmount" style={{ color: '#007bff', fontWeight: 'bold', fontSize: '18px' }}>{bookingData.price.toLocaleString("vi-VN")} VND</span></p>
                    <p style={{ margin: '5px 0' }}><strong>Phương thức thanh toán:</strong> <span id="successMethod">{getPaymentMethodLabel(bookingData.paymentMethod)}</span></p>
                    <p style={{ margin: '10px 0 0 0' }} id="successStatus">
                      <strong>Trạng thái:</strong> <span style={{ color: bookingData.paymentMethod === "at_bus_company" ? '#ffc107' : '#28a745', fontWeight: 'bold' }}>
                        {bookingData.paymentMethod === "at_bus_company" ? "⏳ Đang chờ nhà xe xác nhận" : "✅ Thanh toán thành công"}
                      </span>
                    </p>
                  </div>
                  <p style={{ marginTop: '15px', fontSize: '14px', color: '#666', textAlign: 'center' }}>
                    Vui lòng lưu lại mã vé để tra cứu và sử dụng khi cần thiết.
                  </p>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-primary" onClick={() => setShowSuccessModal(false)}>Đóng</button>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show" style={{ display: 'block', zIndex: 1050 }}></div>
        </>
      )}

      {!bannerImageError && (
        <div className="vivu-phone-banner">
          <img 
            src="/img/vivu-phone-banner.png.png" 
            alt="vivu phone banner" 
            onError={() => setBannerImageError(true)}
          />
        </div>
      )}

      <footer>
        <div className="parent">
          <div className="div1" style={{ display: "flex", flexDirection: "column" }}>
            <h4>Tin tức</h4>
            <a>Xe Limousine - Đẳng cấp hạng thương gia thời đại mới</a>
            <a>Tổng quan các bến xe Vũng Tàu - Giới thiệu thông tin lịch trình nhà xe</a>
            <a>Top 31 nhà xe limousine, xe giường nằm đi Đà Lạt</a>
          </div>
          <div className="div2" style={{ display: "flex", flexDirection: "column" }}>
            <h4>Tuyến đường</h4>
            <a>Xe đi Buôn Mê Thuột từ Sài Gòn</a>
            <a>Xe đi Vũng Tàu từ Sài Gòn</a>
            <a>Xe đi Nha Trang từ Sài Gòn</a>
            <a>Xe đi Đà Lạt từ Sài Gòn</a>
            <a>Xe đi Sapa từ Hà Nội</a>
            <a>Xe đi Hải Phòng từ Hà Nội</a>
            <a>Xe đi Vinh từ Hà Nội</a>
          </div>
          <div className="div3" style={{ display: "flex", flexDirection: "column" }}>
            <h4>Xe Limousine</h4>
            <a>Xe Limousine đi Đà Lạt từ Sài Gòn</a>
            <a>Xe Limousine đi Vũng Tàu từ Sài Gòn</a>
            <a>Xe Limousine đi Nha Trang từ Sài Gòn</a>
            <a>Xe Limousine đi Hải Phòng từ Hà Nội</a>
            <a>Xe Limousine đi Hạ Long từ Hà Nội</a>
            <a>Xe Limousine đi Sapa Từ Hà Nội</a>
            <a>Xe Limousine đi Quảng Ninh từ Hà Nội</a>
          </div>
          <div className="div4" style={{ display: "flex", flexDirection: "column" }}>
            <h4>Bến xe</h4>
            <a>Bến xe Miền Đông</a>
            <a>Bến xe Trung tâm Đà Nẵng</a>
            <a>Bến xe Gia Lâm</a>
            <a>Bến xe Mỹ Đình</a>
            <a>Bến xe An Sương</a>
            <a>Bến xe Nước Ngầm</a>
            <a>Bến xe Miền Tây</a>
          </div>
          <div className="div5" style={{ display: "flex", flexDirection: "column" }}>
            <h4>Nhà xe</h4>
            <a>Xe Sao Việt</a>
            <a>Xe Hoa Mai</a>
            <a>Xe Hạ Long Travel</a>
            <a>Xe Quốc Đạt</a>
            <a>Xe Thanh Bình Xanh</a>
            <a>Xe Thiện Thành limousine</a>
            <a>Xe Hồng Sơn Phú Yên</a>
            <a>Xe Tiến Oanh</a>
          </div>
          <div className="div6" style={{ display: "flex", flexDirection: "column" }}>
            <a>Xe Hải Âu</a>
            <a>Xe Chí́n Nghĩa</a>
            <a>Xe Hưng Long</a>
            <a>Xe Kim Mạnh Hùng</a>
            <a>Xe Tuấn Hưng</a>
            <a>Xe Khanh Phong</a>
            <a>Xe An Anh (Quê Hương)</a>
            <a>Xe Minh Quốc</a>
          </div>
          <div className="div7" style={{ display: "flex", flexDirection: "column" }}>
            <a>Xe Văn Minh</a>
            <a>Xe Anh Tuyên</a>
            <a>Xe Điền Linh</a>
            <a>Xe Hạnh Cafe</a>
            <a>Xe Tuấn Nga</a>
            <a>Xe Ngọc Ánh Sài Gòn</a>
            <a>Xe Hùng Cường</a>
            <a>Xe Thuận Tiến</a>
          </div>
          <div className="div8" style={{ display: "flex", flexDirection: "column" }}>
            <h4>Về Chúng Tôi</h4>
            <a>Giới Thiệu Vivutoday</a>
            <a>Liên Hệ</a>
            <a>Giá trị cốt lõi</a>
          </div>
          <div className="div9" style={{ display: "flex", flexDirection: "column" }}>
            <h4>Hỗ trợ</h4>
            <a>Chính sách bảo mật</a>
            <a>Chính sách điều khoản và giao dịch chung</a>
            <a>Chính sách đổi trả và hoàn tiền</a>
            <a>Chính sách thanh toán</a>
            <a>Quy chế hoạt động</a>
          </div>
          <div className="div10" style={{ display: "flex", flexDirection: "column" }}>
            <h4>Liên hệ</h4>
            <p>Hotline: <span>1900 0152</span></p>
            <p>(Cược phí: 3.000 đồng/phút)</p>
            <p>Hotline: <span>1900.996.678</span></p>
            <p>(Cược phí: 1.000 đồng/phút)</p>
            <p>Hotline: <span>1900.0179</span></p>
            <p>Cược phí: 8000đ/phút (dịch vụ đặt vé nhanh 24/7)</p>
          </div>
          <div className="div11" style={{ display: "flex", flexDirection: "column" }}>
            <h4>Chứng nhận</h4>
            <img src="/img/dmca_protected_15_120.png.png" alt="" width="98px" height="55.6" />
            <img src="/img/handle_cert.png.png" alt="" width="98px" height="44.53" />
            <img src="/img/BCT-LOGO.webp.png" alt="" width="98px" height="37.06" />
          </div>
        </div>
      </footer>

      {/* Modal backdrop - chỉ cho modal chưa có backdrop riêng */}
      {showPaymentMethod && (
        <div className="modal-backdrop fade show" style={{ display: 'block', zIndex: 1050 }}></div>
      )}
    </>
  );
};

export default TicketManager;
