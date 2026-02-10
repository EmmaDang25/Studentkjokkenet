
"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea";

export default function Create() {
    const [ingredientName, setIngredientName] = useState("");
    const [ingredientAmount, setIngredientAmount] = useState("");
    const [ingredientUnit, setIngredientUnit] = useState("");
    const [ingredients, setIngredients] = useState<
        { name: string; amount: string; unit: string }[]
    >([]);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const addIngredient = () => {
        const trimmedName = ingredientName.trim();

        if (!trimmedName) {
            return;
        }

        setIngredients((prev) => [
            ...prev,
            {
                name: trimmedName,
                amount: ingredientAmount.trim(),
                unit: ingredientUnit.trim(),
            },
        ]);
        setIngredientName("");
        setIngredientAmount("");
        setIngredientUnit("");
    };

    const removeIngredient = (index: number) => {
        setIngredients((prev) => prev.filter((_, i) => i !== index));
    };

    const clearAllIngredients = () => {
        setIngredients([]);
    };

    const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];

        if (!file) {
            setImagePreview((prev) => {
                if (prev) {
                    URL.revokeObjectURL(prev);
                }
                return null;
            });
            return;
        }

        const nextUrl = URL.createObjectURL(file);
        setImagePreview((prev) => {
            if (prev) {
                URL.revokeObjectURL(prev);
            }
            return nextUrl;
        });
    };

    useEffect(() => {
        return () => {
            if (imagePreview) {
                URL.revokeObjectURL(imagePreview);
            }
        };
    }, [imagePreview]);

    return (
        <div className="space-y-6 px-6">
            <Button onClick={() => window.history.back()}>Tilbake</Button>
            <div className="flex items-start justify-between">
                <h1 className="text-3xl font-bold">Opprett en oppskrift</h1>
                <div className="relative text-right">
                    <label htmlFor="recipe-image" className="block mb-1 text-sm font-medium">
                        Last opp bilde
                    </label>
                    <Input
                        id="recipe-image"
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                    />
                    {imagePreview ? (
                        <img
                            src={imagePreview}
                            alt="Forhandsvisning"
                            className="absolute right-6 top-full mt-3 h-80 w-[28rem] rounded-md object-cover"
                        />
                    ) : null}
                </div>
            </div>

            <div>
                <label htmlFor="recipe-title" className="block">
                    Tittel
                </label>
                <Input
                    id="recipe-title"
                    placeholder="Skriv inn tittel"
                    className="w-82"
                />
            </div>
            <div className="flex gap-6">
                
            {/* Tidsanslag */}
            <div>
                <label htmlFor="timeMinutes" className="block mb-1">
                Tidsanslag (min)
                </label>
                <Input
                id="timeMinutes"
                type="number"
                placeholder="30"
                min={1}
                className="w-50"
                />
            </div>

            {/* Vanskelighetsgrad */}
            <div>
                <label htmlFor="difficulty" className="block mb-1">
                Vanskelighetsgrad (1–5)
                </label>
                <Select>
                    <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="1" />
                </SelectTrigger>
                <SelectContent>
                    <SelectGroup>
                    <SelectItem value="1">1</SelectItem>
                    <SelectItem value="2">2</SelectItem>
                    <SelectItem value="3">3</SelectItem>
                    <SelectItem value="4">4</SelectItem>
                    <SelectItem value="5">5</SelectItem>
                    </SelectGroup>
                </SelectContent>            
                </Select>
            </div>

            {/* Sunnhetsgrad */}
            <div>
                <label htmlFor="healthiness" className="block mb-1">
                Sunnhetsgrad (1–5)
                </label>
                <Select>
                    <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="1" />
                </SelectTrigger>
                <SelectContent>
                    <SelectGroup>
                    <SelectItem value="1">1</SelectItem>
                    <SelectItem value="2">2</SelectItem>
                    <SelectItem value="3">3</SelectItem>
                    <SelectItem value="4">4</SelectItem>
                    <SelectItem value="5">5</SelectItem>
                    </SelectGroup>
                </SelectContent>            
                </Select>
            </div>
            </div>

            <div className="space-y-3">
                <h2 className="text-xl font-semibold">Ingredienser</h2>
                <div className="flex gap-6">
                    <div>
                        <label htmlFor="ingredient-name" className="block mb-1">
                            Navn
                        </label>
                        <Input
                            id="ingredient-name"
                            placeholder="Mel"
                            className="w-48"
                            value={ingredientName}
                            onChange={(event) =>
                                setIngredientName(event.target.value)
                            }
                        />
                    </div>
                    <div>
                        <label htmlFor="ingredient-amount" className="block mb-1">
                            Mengde
                        </label>
                        <Input
                            id="ingredient-amount"
                            type="number"
                            placeholder="2"
                            className="w-24"
                            value={ingredientAmount}
                            onChange={(event) =>
                                setIngredientAmount(event.target.value)
                            }
                        />
                    </div>
                    <div>
                        <label htmlFor="ingredient-unit" className="block mb-1">
                            Enhet
                        </label>
                        <Input
                            id="ingredient-unit"
                            placeholder="dl"
                            className="w-24"
                            value={ingredientUnit}
                            onChange={(event) =>
                                setIngredientUnit(event.target.value)
                            }
                        />
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button type="button" onClick={addIngredient}>
                        Legg til ingrediens
                    </Button>
                    {ingredients.length > 0 && (
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={clearAllIngredients}
                        >
                            Slett alle
                        </Button>
                    )}
                </div>
                <div className="flex gap-6">
                    {ingredients.length > 0 ? (
                        <div className="border rounded-md p-4 bg-muted/30 max-h-64 w-100 overflow-y-auto">
                            <h3 className="font-semibold mb-2">Lagrede ingredienser</h3>
                            <ul className="space-y-1 text-sm">
                                {ingredients.map((ingredient, index) => (
                                    <li
                                        key={`${ingredient.name}-${index}`}
                                        className="flex items-center gap-2"
                                    >
                                        <span>
                                            <span className="font-bold">{index + 1}.</span>{" "}
                                            {ingredient.amount
                                                ? `${ingredient.amount} `
                                                : ""}
                                            {ingredient.unit ? `${ingredient.unit} ` : ""}
                                            {ingredient.name}
                                        </span>
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => removeIngredient(index)}
                                        >
                                            Slett
                                        </Button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ) : null}
                    <div className="ml-auto">
                        <label htmlFor="preparation" className="block mb-1 text-xl font-semibold">
                            Fremgangsmåte
                        </label>
                        <Textarea
                            id="preparation"
                            placeholder="Beskriv hvordan oppskriften lages..."
                            className="w-180 min-h-[200px] rounded-md border border-input bg-background px-3 py-2 text-sm"
                        />
                        <div className="flex justify-end mt-4">
                            <Button>Publiser</Button>
                        </div>
                    </div>
                </div>
            </div>

           
        </div>
    );
}