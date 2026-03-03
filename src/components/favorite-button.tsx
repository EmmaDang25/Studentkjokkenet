"use client";

import { HeartIcon } from "lucide-react";
import { Toggle } from "@/components/ui/toggle";
import { useEffect, useState } from "react";

type FavoriteButtonProps = {
	pressed: boolean;
	onPressedChange: (pressed: boolean) => void;
};

export function FavoriteButton({
	pressed,
	onPressedChange,
}: FavoriteButtonProps) {
	const [localPressed, setLocalPressed] = useState(pressed);

	useEffect(() => {
		setLocalPressed(pressed);
	}, [pressed]);

	const handlePressedChange = (nextPressed: boolean) => {
		setLocalPressed(nextPressed);
		onPressedChange(nextPressed);
	};

	return (
		<Toggle
			aria-label="Toggle Favorite"
			size="sm"
			variant="outline"
			className="transition-colors duration-75 data-[state=on]:border-red-300 data-[state=on]:bg-red-100"
			pressed={localPressed}
			onPressedChange={handlePressedChange}
		>
			<HeartIcon className="size-7 transition-colors duration-75 group-data-[state=off]/toggle:text-red-500 group-data-[state=on]/toggle:text-red-500 group-data-[state=on]/toggle:fill-red-500" />
		</Toggle>
	);
}
