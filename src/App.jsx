import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import VillageProfile from "./pages/VillageProfile";
import BusinessDirectory from "./pages/BusinessDirectory";
import BusinessDetail from "./pages/BusinessDetail";
import RiskMap from "./pages/RiskMap";
import AboutKreasi from "./pages/AboutKreasi";
import NotFound from "./pages/NotFound";
import GovernmentPage from "./pages/GovernmentPage";
import TourismPage from "./pages/TourismPage";
import InformationPage from "./pages/InformationPage";
export default function App(){return <Routes><Route path="/" element={<Home/>}/><Route path="/profil" element={<VillageProfile/>}/><Route path="/pemerintahan" element={<GovernmentPage/>}/><Route path="/wisata" element={<TourismPage/>}/><Route path="/informasi" element={<InformationPage/>}/><Route path="/umkm" element={<BusinessDirectory/>}/><Route path="/umkm/:id" element={<BusinessDetail/>}/><Route path="/peta-risiko" element={<RiskMap/>}/><Route path="/tentang" element={<AboutKreasi/>}/><Route path="*" element={<NotFound/>}/></Routes>}