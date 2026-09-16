import {CircleDot,Volleyball,CircleDashed,Footprints,Goal,Target,Flag,Activity,Dumbbell,Trophy} from "lucide-react";
export default function SportSymbol({sport}:{sport:string}) {
  const icons:Record<string,typeof Trophy>={football:CircleDot,volleyball:Volleyball,basketball:CircleDashed,athletics:Footprints,rugby:Activity,netball:Goal,hockey:Target,tennis:CircleDot,boxing:Dumbbell,motorsport:Flag};
  const Icon=icons[sport.toLowerCase()]||Trophy;
  return <Icon aria-hidden="true"/>;
}
