import { Button } from "@mui/material";

type SquareProps = {
	value: "X" | "O" | null;
	onClick: () => void;
	disabled?: boolean;
};

// One cell on the board. Empty cells are clickable; filled cells stay locked.
export default function Square({ value, onClick, disabled }: SquareProps) {
	const markColor =
		value === "X" ? "primary.main" : value === "O" ? "secondary.main" : undefined;

	return (
		<Button
			variant="outlined"
			color={value === "O" ? "secondary" : "primary"}
			onClick={onClick}
			disabled={disabled || value !== null}
			sx={{
				width: 84,
				height: 84,
				minWidth: 84,
				fontSize: "2rem",
				fontWeight: 800,
				color: markColor,
				borderWidth: 2,
				bgcolor: value ? "background.paper" : "transparent",
				"&:hover": {
					borderWidth: 2,
					bgcolor: value ? "background.paper" : "action.hover",
				},
				// Keep X/O colors readable even when the button is disabled.
				"&.Mui-disabled": {
					color: markColor,
					borderColor:
						value === "O"
							? "secondary.light"
							: value === "X"
								? "primary.light"
								: undefined,
					opacity: 1,
				},
			}}
		>
			{value ?? ""}
		</Button>
	);
}
