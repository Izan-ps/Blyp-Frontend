import { Home, Refrigerator, ClipboardList, Wallet, ChefHat, UserCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function useNavItems() {
  const { t } = useTranslation();
  return [
    { to: '/dashboard', icon: Home,          label: t('appnav.home')               },
    { to: '/fridge',    icon: Refrigerator,  label: t('appnav.fridge')             },
    { to: '/lists',     icon: ClipboardList, label: t('appnav.lists')              },
    { to: '/expenses',  icon: Wallet,        label: t('appnav.expenses'), pro: true },
    { to: '/recipes',   icon: ChefHat,       label: t('appnav.recipes'),  pro: true },
    { to: '/account',   icon: UserCircle,    label: t('appnav.account')            },
  ];
}
