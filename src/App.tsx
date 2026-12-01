import { Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import "react-image-crop/dist/ReactCrop.css";
import ProtectedRoute from "@/components/layout/ProtectedRoute";
import Home from "@/modules/dashboard/pages/Home";
import SignIn from "@/modules/auth/pages/SignIn";
import SignUp from "@/modules/auth/pages/SignUp";
import ForgetPassword from "@/modules/auth/pages/ForgetPassword";
import Maintenance from "@/modules/maintenance/pages/Maintenance";
import MemberList from "@/modules/members/pages/MemberList";
import MemberView from "@/modules/members/pages/MemberView";
import MemberEdit from "@/modules/members/pages/MemberEdit";
import CategoryView from "@/modules/members/pages/CategoryView";
import CategoryList from "@/modules/categories/pages/category/CategoryList";
import CategoryAdd from "@/modules/categories/pages/category/CategoryAdd";
import CategoryEdit from "@/modules/categories/pages/category/CategoryEdit";
import SubCategoryList from "@/modules/categories/pages/sub-category/SubCategoryList";
import SubCategoryAdd from "@/modules/categories/pages/sub-category/SubCategoryAdd";
import SubCategoryEdit from "@/modules/categories/pages/sub-category/SubCategoryEdit";
import UserList from "@/modules/consumers/pages/UserList";
import HoldUser from "@/modules/consumers/pages/HoldUser";
import DeleteUser from "@/modules/consumers/pages/DeleteUser";
import SliderList from "@/modules/sliders/pages/adv/SliderList";
import AddSlider from "@/modules/sliders/pages/adv/AddSlider";
import EditSlider from "@/modules/sliders/pages/adv/EditSlider";
import PopupSlider from "@/modules/sliders/pages/popup/PopupSlider";
import AddPopupSlider from "@/modules/sliders/pages/popup/AddPopupSlider";
import EditPopupSlider from "@/modules/sliders/pages/popup/EditPopupSlider";
import ProductList from "@/modules/products/pages/ProductList";
import ProductAdd from "@/modules/products/pages/ProductAdd";
import ProductEdit from "@/modules/products/pages/ProductEdit";
import FeedbackList from "@/modules/feedback/pages/FeedbackList";
import NotificationList from "@/modules/notifications/pages/NotificationList";
import AddNotification from "@/modules/notifications/pages/AddNotification";
import EditNotification from "@/modules/notifications/pages/EditNotification";
import Settings from "@/modules/settings/pages/Settings";
import ReferralProductList from "@/modules/referral/pages/ReferralProductList";
import ReferralProductAdd from "@/modules/referral/pages/ReferralProductAdd";
import ReferralProductEdit from "@/modules/referral/pages/ReferralProductEdit";
import ReferralPointsList from "@/modules/referral/pages/ReferralPointsList";
import ReferralClaimsList from "@/modules/referral/pages/ReferralClaimsList";
import BlogList from "@/modules/blog/pages/BlogList";
import BlogAdd from "@/modules/blog/pages/BlogAdd";
import BlogEdit from "@/modules/blog/pages/BlogEdit";
import GalleryList from "@/modules/gallery/pages/GalleryList";
import GalleryAdd from "@/modules/gallery/pages/GalleryAdd";
import GalleryEdit from "@/modules/gallery/pages/GalleryEdit";
import TestimonialList from "@/modules/testimonial/pages/TestimonialList";
import TestimonialAdd from "@/modules/testimonial/pages/TestimonialAdd";
import TestimonialEdit from "@/modules/testimonial/pages/TestimonialEdit";
import ClientList from "@/modules/client/pages/ClientList";
import ClientAdd from "@/modules/client/pages/ClientAdd";
import ClientEdit from "@/modules/client/pages/ClientEdit";
import FaqList from "@/modules/faq/pages/FaqList";
import FaqAdd from "@/modules/faq/pages/FaqAdd";
import FaqEdit from "@/modules/faq/pages/FaqEdit";

const App = () => {
  return (
    <>
      <Toaster
        position="top-right"
        reverseOrder={false}
        toastOptions={{
          success: {
            style: {
              background: "#10B981",
              color: "#FFFFFF",
            },
          },
          error: {
            style: {
              background: "#EF4444",
              color: "#FFFFFF",
            },
          },
        }}
      />
      <Routes>
        <Route path="/" element={<SignIn />} />
        <Route path="/register" element={<SignUp />} />
        <Route path="/forget-password" element={<ForgetPassword />} />
        <Route path="/home" element={<ProtectedRoute element={<Home />} />} />
        <Route path="/maintenance" element={<Maintenance />} />

        <Route path="/member-list" element={<MemberList />} />
        <Route path="/member-view/:id" element={<MemberView />} />
        <Route path="/member-edit/:id" element={<MemberEdit />} />
        <Route path="/category-view/:id" element={<CategoryView />} />
        <Route path="/category" element={<CategoryList />} />
        <Route path="/sub-category" element={<SubCategoryList />} />
        <Route path="/add-subCategory" element={<SubCategoryAdd />} />
        <Route path="/add-category" element={<CategoryAdd />} />
        <Route path="/category-edit/:id" element={<CategoryEdit />} />
        <Route path="/sub-category-edit/:id" element={<SubCategoryEdit />} />
        <Route path="/user-list" element={<UserList />} />
        <Route path="/adv-slider" element={<SliderList />} />
        <Route path="/popup-slider" element={<PopupSlider />} />
        <Route path="/add-slider" element={<AddSlider />} />
        <Route path="/slider-edit/:id" element={<EditSlider />} />
        <Route path="/add-popup-slider" element={<AddPopupSlider />} />
        <Route path="/popup-slider-edit/:id" element={<EditPopupSlider />} />
        <Route path="/hold-user" element={<HoldUser />} />
        <Route path="/delete-user" element={<DeleteUser />} />
        <Route path="/product" element={<ProductList />} />
        <Route path="/add-product" element={<ProductAdd />} />
        <Route path="/edit-product/:id" element={<ProductEdit />} />
        <Route path="/referral-products" element={<ReferralProductList />} />
        <Route path="/add-referral-product" element={<ReferralProductAdd />} />
        <Route path="/edit-referral-product/:id" element={<ReferralProductEdit />} />
        <Route path="/referral-points" element={<ReferralPointsList />} />
        <Route path="/referral-claims" element={<ReferralClaimsList />} />
        <Route path="/feedback" element={<FeedbackList />} />
        <Route path="/notification" element={<NotificationList />} />
        <Route path="/add-notification" element={<AddNotification />} />
        <Route path="/edit-notification/:id" element={<EditNotification />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/blog-list" element={<BlogList />} />
        <Route path="/add-blog" element={<BlogAdd />} />
        <Route path="/edit-blog/:id" element={<BlogEdit />} />
        <Route path="/gallery-list" element={<GalleryList />} />
        <Route path="/add-gallery" element={<GalleryAdd />} />
        <Route path="/edit-gallery/:id" element={<GalleryEdit />} />
        <Route path="/testimonial-list" element={<TestimonialList />} />
        <Route path="/add-testimonial" element={<TestimonialAdd />} />
        <Route path="/edit-testimonial/:id" element={<TestimonialEdit />} />
        <Route path="/client-list" element={<ClientList />} />
        <Route path="/add-client" element={<ClientAdd />} />
        <Route path="/edit-client/:id" element={<ClientEdit />} />
        <Route path="/faq-list" element={<FaqList />} />
        <Route path="/add-faq" element={<FaqAdd />} />
        <Route path="/edit-faq/:id" element={<FaqEdit />} />
      </Routes>
    </>
  );
};

export default App;
