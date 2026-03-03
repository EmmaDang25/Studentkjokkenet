"use client";

import { HeartIcon } from "lucide-react";
import { Toggle } from "@/components/ui/toggle";

type FavoriteButtonProps = {
	pressed: boolean;
	onPressedChange: (pressed: boolean) => void;
};

export function FavoriteButton({
	pressed,
	onPressedChange,
}: FavoriteButtonProps) {
	return (
		<Toggle
			aria-label="Toggle Favorite"
			size="sm"
			variant="outline"
			className="data-[state=on]:border-red-300 data-[state=on]:bg-red-100 "
			pressed={pressed}
			onPressedChange={onPressedChange}
		>
			<HeartIcon className="size-7 transition-colors group-data-[state=off]/toggle:text-red-500 group-data-[state=on]/toggle:text-red-500 group-data-[state=on]/toggle:fill-red-500 duration-1" />
		</Toggle>
	);
}
