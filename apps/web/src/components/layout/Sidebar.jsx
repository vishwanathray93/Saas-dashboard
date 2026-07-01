import Brand from './Brand';
import Navigation from './Navigation';
import SidebarFooter from './SidebarFooter';

export default function Sidebar() {
  return (
    <aside className="sidebar" id="sidebar">
      <Brand />
      <Navigation />
      <SidebarFooter />
    </aside>
  );
}