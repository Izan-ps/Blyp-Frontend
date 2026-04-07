import { Home, Refrigerator, ClipboardList, Wallet, ChefHat, UserCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function useNavItems() {
  const { t } = useTranslation();
  return [
    { to: '/dashboard', icon: Home,          label: t('appnav.home')               },
    { to: '/nevera',    icon: Refrigerator,  label: t('appnav.fridge')             },
    { to: '/listas',    icon: ClipboardList, label: t('appnav.lists')              },
    { to: '/gastos',    icon: Wallet,        label: t('appnav.expenses'), pro: true },
    { to: '/recetas',   icon: ChefHat,       label: t('appnav.recipes'),  pro: true },
    { to: '/cuenta',    icon: UserCircle,    label: t('appnav.account')            },
  ];
}
