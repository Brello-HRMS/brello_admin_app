import {
  ChevronDown,
  ChevronRight,
  Globe,
  LogOut,
  PanelLeftClose,
  PanelRightClose,
} from 'lucide-react';
import React, { useState, useMemo } from 'react';
import { useLocation } from 'react-router-dom';

import profileAvatar from '../../../assets/image/dummy_profile.png';
import { Popover } from '../../common/Popover';
import { useMediaQuery } from '../../../hooks/useMediaQuery';
import { useLogout } from '../../../features/auth/api/useLogout';
import { getAuthUser } from '../../../utils/authUtils';
import { useBreadcrumbStore } from '../../../store/breadcrumb.store';

import styles from './Header.module.scss';

/** URL segments that are record IDs (UUIDs or long numbers), not page names */
const ID_SEGMENT = /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|\d{3,})$/i;

export interface HeaderProps {
  isSidebarCollapsed: boolean;
  toggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ toggleSidebar, isSidebarCollapsed }) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const isDesktop = useMediaQuery('(min-width: 601px)');
  const location = useLocation();
  const { mutate: logout } = useLogout();

  const authUser = getAuthUser();

  const fullName = authUser
    ? `${authUser.first_name || ''} ${authUser.last_name || ''}`.trim()
    : 'User';

  const designation = 'Platform Admin';

  const avatarUrl = profileAvatar;

  // Detail pages register a readable name for the ID in their URL.
  const idLabels = useBreadcrumbStore((st) => st.labels);

  const breadcrumbs = useMemo(() => {
    const segments = location.pathname.split('/').filter(Boolean);

    const formatSegment = (segment: string) => {
      const label = idLabels[segment];
      if (label) return label;
      // An ID the page hasn't named (yet): never show the raw value
      if (ID_SEGMENT.test(segment)) return 'Details';
      return segment.charAt(0).toUpperCase() + segment.slice(1);
    };

    const allCrumbs = segments.reduce<{ label: string; path: string }[]>((crumbs, segment) => {
      const cumulativePath = `${crumbs.length > 0 ? crumbs[crumbs.length - 1].path : ''}/${segment}`;
      return [...crumbs, { label: formatSegment(segment), path: cumulativePath }];
    }, []);

    if (allCrumbs.length <= 4) return allCrumbs;

    return [allCrumbs[0], { label: '...', path: '' }, ...allCrumbs.slice(-2)];
  }, [location.pathname, idLabels]);

  const profileActionItems = [
    {
      icon: <LogOut size={16} />,
      title: 'Logout',
      action: () => {
        setIsProfileOpen(false);
        logout();
      },
    },
  ];

  return (
    <header className={styles.header}>
      <div className={styles.leftSection}>
        <button className="icon-button" aria-label="Toggle Navigation" onClick={toggleSidebar}>
          {isSidebarCollapsed ? <PanelRightClose size={20} /> : <PanelLeftClose size={20} />}
        </button>

        {isDesktop && <div className={styles.divider} />}

        <div className={styles.breadcrumbsContainer}>
          {isDesktop && <Globe size={18} className={styles.breadcrumbIcon} />}

          {breadcrumbs.map((crumb, index) => {
            const isActive = index === breadcrumbs.length - 1 && crumb.path !== '';
            return (
              <div key={`${crumb.path}-${index}`} className={styles.breadcrumbSegment}>
                {index > 0 && <ChevronRight size={16} className={styles.chevronIcon} />}
                <div className={`${styles.breadcrumbPill} ${isActive ? styles.active : ''}`}>
                  {crumb.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className={styles.rightSection}>
        <Popover
          isOpen={isProfileOpen}
          setIsOpen={setIsProfileOpen}
          trigger={
            <div
              className={styles.profileWidget}
              aria-expanded={isProfileOpen}
              aria-haspopup="true"
            >
              <img src={avatarUrl} alt={fullName} className={styles.avatar} />
              <div className={styles.profileInfo}>
                <span className={styles.profileName}>{fullName}</span>
                <span className={styles.profileRole}>{designation}</span>
              </div>
              <ChevronDown
                size={20}
                className={`${styles.profileChevron} ${isProfileOpen ? styles.isOpen : ''}`}
              />
            </div>
          }
          items={profileActionItems}
        />
      </div>
    </header>
  );
};
