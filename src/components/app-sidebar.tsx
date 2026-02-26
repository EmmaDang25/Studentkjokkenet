import { Select } from "./ui/select";
import { Label } from "./ui/label";

export function AppSidebar() {
  return (
    <aside className="w-64 bg-gray-100 p-4">
      <h2 className="text-lg font-bold">Filter</h2>
      <div className="mt-4">
        <Label htmlFor="difficulty">Vanskelighetsgrad</Label>
        <div className="mt-2">
          <div id="difficulty">
            <Select>
              <option value="">Alle</option>
              <option value="easy">Lett</option>
              <option value="medium">Middels</option>
              <option value="hard">Vanskelig</option>
            </Select>
          </div>
        </div>
      </div>
      <div className="mt-6">
        <Label htmlFor="time">Tidsbruk</Label>
        <div className="mt-2">
          <div id="time">
            <Select>
              <option value="">Alle</option>
              <option value="short">Kort (under 30 min)</option>
              <option value="medium">Middels (30-60 min)</option>
              <option value="long">Lang (over 60 min)</option>
            </Select>
          </div>
        </div>
      </div>
    </aside>
  );
}