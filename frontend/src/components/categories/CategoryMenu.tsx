import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ChevronDown } from 'lucide-react';
import { Link } from '@tanstack/react-router';

const CATEGORIES = ['Electronics', 'Fashion', 'Home', 'Sports', 'Books', 'Toys'];

interface CategoryMenuProps {
  mobile?: boolean;
}

export default function CategoryMenu({ mobile = false }: CategoryMenuProps) {
  if (mobile) {
    return (
      <div className="flex flex-col gap-1">
        <div className="px-2 py-1.5 text-sm font-medium text-muted-foreground">Categories</div>
        {CATEGORIES.map((category) => (
          <Button key={category} variant="ghost" className="justify-start" asChild>
            <Link to="/category/$categoryName" params={{ categoryName: category }}>
              {category}
            </Link>
          </Button>
        ))}
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm">
          Categories
          <ChevronDown className="h-4 w-4 ml-1" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {CATEGORIES.map((category) => (
          <DropdownMenuItem key={category} asChild>
            <Link to="/category/$categoryName" params={{ categoryName: category }}>
              {category}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
