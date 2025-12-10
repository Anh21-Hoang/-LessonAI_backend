import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trash2, Plus } from "lucide-react";
import { roboticsInfoSchema, equipmentDetailsSchema } from "@shared/schema";
import { z } from "zod";
import { useState } from "react";

const combinedSchema = z.object({
  roboticsInfo: roboticsInfoSchema.optional(),
  equipmentDetails: equipmentDetailsSchema.optional(),
});

export type RoboticsEquipmentData = z.infer<typeof combinedSchema>;

interface RoboticsEquipmentFormProps {
  onSubmit: (data: RoboticsEquipmentData) => void;
  onBack: () => void;
  initialData?: Partial<RoboticsEquipmentData>;
}

export function RoboticsEquipmentForm({ onSubmit, onBack, initialData }: RoboticsEquipmentFormProps) {
  const [tools, setTools] = useState(initialData?.equipmentDetails?.tools || []);
  const [consumables, setConsumables] = useState(initialData?.equipmentDetails?.consumables || []);
  const [sensors, setSensors] = useState(initialData?.roboticsInfo?.sensors || []);
  const [actuators, setActuators] = useState(initialData?.roboticsInfo?.actuators || []);
  const [software, setSoftware] = useState(initialData?.equipmentDetails?.computers?.software || []);
  const [robotComponents, setRobotComponents] = useState(initialData?.equipmentDetails?.robotKits?.components || []);

  const form = useForm<RoboticsEquipmentData>({
    resolver: zodResolver(combinedSchema),
    defaultValues: {
      roboticsInfo: {
        robotType: "",
        sensors: [],
        actuators: [],
        programmingLanguage: "",
        complexity: "beginner",
        ...initialData?.roboticsInfo,
      },
      equipmentDetails: {
        computers: {
          quantity: 0,
          specifications: "",
          software: [],
          ...initialData?.equipmentDetails?.computers,
        },
        robotKits: {
          quantity: 0,
          type: "",
          components: [],
          ...initialData?.equipmentDetails?.robotKits,
        },
        tools: [],
        consumables: [],
        ...initialData?.equipmentDetails,
      },
    },
  });

  const addTool = () => {
    setTools([...tools, { name: "", quantity: 1, description: "" }]);
  };

  const removeTool = (index: number) => {
    setTools(tools.filter((_, i) => i !== index));
  };

  const updateTool = (index: number, field: string, value: string | number) => {
    const newTools = [...tools];
    newTools[index] = { ...newTools[index], [field]: value };
    setTools(newTools);
  };

  const addConsumable = () => {
    setConsumables([...consumables, { name: "", quantity: 1, unit: "cái" }]);
  };

  const removeConsumable = (index: number) => {
    setConsumables(consumables.filter((_, i) => i !== index));
  };

  const updateConsumable = (index: number, field: string, value: string | number) => {
    const newConsumables = [...consumables];
    newConsumables[index] = { ...newConsumables[index], [field]: value };
    setConsumables(newConsumables);
  };

  const addListItem = (list: string[], setList: (list: string[]) => void, item: string) => {
    if (item.trim() && !list.includes(item.trim())) {
      setList([...list, item.trim()]);
    }
  };

  const removeListItem = (list: string[], setList: (list: string[]) => void, index: number) => {
    setList(list.filter((_, i) => i !== index));
  };

  const handleSubmit = (data: RoboticsEquipmentData) => {
    const finalData = {
      ...data,
      roboticsInfo: {
        ...data.roboticsInfo,
        sensors,
        actuators,
      },
      equipmentDetails: {
        ...data.equipmentDetails,
        tools,
        consumables,
        computers: {
          ...data.equipmentDetails?.computers,
          software,
        },
        robotKits: {
          ...data.equipmentDetails?.robotKits,
          components: robotComponents,
        },
      },
    };
    onSubmit(finalData);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-primary mb-2">
          Thông tin Robot và Thiết bị
        </h1>
        <p className="text-muted-foreground">
          Nhập thông tin chi tiết về robot và thiết bị sử dụng trong khóa học
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* Robotics Information Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                🤖 Thông tin Robot
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="roboticsInfo.robotType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Loại Robot</FormLabel>
                      <FormControl>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <SelectTrigger data-testid="select-robot-type">
                            <SelectValue placeholder="Chọn loại robot" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="mBot">mBot</SelectItem>
                            <SelectItem value="Arduino">Arduino</SelectItem>
                            <SelectItem value="Micro:bit">Micro:bit</SelectItem>
                            <SelectItem value="Raspberry Pi">Raspberry Pi</SelectItem>
                            <SelectItem value="LEGO Mindstorms">LEGO Mindstorms</SelectItem>
                            <SelectItem value="other">Khác</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="roboticsInfo.programmingLanguage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ngôn ngữ lập trình</FormLabel>
                      <FormControl>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <SelectTrigger data-testid="select-programming-language">
                            <SelectValue placeholder="Chọn ngôn ngữ" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Scratch">Scratch</SelectItem>
                            <SelectItem value="Python">Python</SelectItem>
                            <SelectItem value="C++">C++</SelectItem>
                            <SelectItem value="JavaScript">JavaScript</SelectItem>
                            <SelectItem value="MicroPython">MicroPython</SelectItem>
                            <SelectItem value="Blockly">Blockly</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="roboticsInfo.complexity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Độ phức tạp</FormLabel>
                      <FormControl>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <SelectTrigger data-testid="select-complexity">
                            <SelectValue placeholder="Chọn độ phức tạp" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="beginner">Người mới bắt đầu</SelectItem>
                            <SelectItem value="intermediate">Trung bình</SelectItem>
                            <SelectItem value="advanced">Nâng cao</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Sensors */}
              <div>
                <FormLabel>Cảm biến sử dụng</FormLabel>
                <div className="mt-2 space-y-2">
                  <div className="flex flex-wrap gap-2">
                    {sensors.map((sensor, index) => (
                      <Badge key={index} variant="secondary" className="gap-1">
                        {sensor}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-4 w-4 p-0"
                          onClick={() => removeListItem(sensors, setSensors, index)}
                          data-testid={`remove-sensor-${index}`}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Select onValueChange={(value) => addListItem(sensors, setSensors, value)}>
                      <SelectTrigger className="w-48" data-testid="select-add-sensor">
                        <SelectValue placeholder="Thêm cảm biến" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Cảm biến siêu âm">Cảm biến siêu âm</SelectItem>
                        <SelectItem value="Cảm biến ánh sáng">Cảm biến ánh sáng</SelectItem>
                        <SelectItem value="Cảm biến nhiệt độ">Cảm biến nhiệt độ</SelectItem>
                        <SelectItem value="Cảm biến âm thanh">Cảm biến âm thanh</SelectItem>
                        <SelectItem value="Cảm biến chuyển động">Cảm biến chuyển động</SelectItem>
                        <SelectItem value="Cảm biến màu sắc">Cảm biến màu sắc</SelectItem>
                        <SelectItem value="Cảm biến va chạm">Cảm biến va chạm</SelectItem>
                        <SelectItem value="Cảm biến từ tính">Cảm biến từ tính</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Actuators */}
              <div>
                <FormLabel>Bộ phận chấp hành</FormLabel>
                <div className="mt-2 space-y-2">
                  <div className="flex flex-wrap gap-2">
                    {actuators.map((actuator, index) => (
                      <Badge key={index} variant="secondary" className="gap-1">
                        {actuator}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-4 w-4 p-0"
                          onClick={() => removeListItem(actuators, setActuators, index)}
                          data-testid={`remove-actuator-${index}`}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Select onValueChange={(value) => addListItem(actuators, setActuators, value)}>
                      <SelectTrigger className="w-48" data-testid="select-add-actuator">
                        <SelectValue placeholder="Thêm bộ phận chấp hành" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Động cơ servo">Động cơ servo</SelectItem>
                        <SelectItem value="Động cơ DC">Động cơ DC</SelectItem>
                        <SelectItem value="Động cơ bước">Động cơ bước</SelectItem>
                        <SelectItem value="Đèn LED">Đèn LED</SelectItem>
                        <SelectItem value="Loa">Loa</SelectItem>
                        <SelectItem value="Màn hình LCD">Màn hình LCD</SelectItem>
                        <SelectItem value="Buzzer">Buzzer</SelectItem>
                        <SelectItem value="Relay">Relay</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Equipment Details Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                💻 Chi tiết Thiết bị
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Computers */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Máy tính</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="equipmentDetails.computers.quantity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Số lượng máy tính</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-computer-quantity"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="equipmentDetails.computers.specifications"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cấu hình máy tính</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="VD: Core i5, 8GB RAM, Windows 10"
                            {...field}
                            data-testid="input-computer-specs"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div>
                  <FormLabel>Phần mềm cài đặt</FormLabel>
                  <div className="mt-2 space-y-2">
                    <div className="flex flex-wrap gap-2">
                      {software.map((item, index) => (
                        <Badge key={index} variant="outline" className="gap-1">
                          {item}
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-4 w-4 p-0"
                            onClick={() => removeListItem(software, setSoftware, index)}
                            data-testid={`remove-software-${index}`}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Select onValueChange={(value) => addListItem(software, setSoftware, value)}>
                        <SelectTrigger className="w-48" data-testid="select-add-software">
                          <SelectValue placeholder="Thêm phần mềm" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Scratch">Scratch</SelectItem>
                          <SelectItem value="Arduino IDE">Arduino IDE</SelectItem>
                          <SelectItem value="Python IDLE">Python IDLE</SelectItem>
                          <SelectItem value="mBlock">mBlock</SelectItem>
                          <SelectItem value="Tinkercad">Tinkercad</SelectItem>
                          <SelectItem value="Fusion 360">Fusion 360</SelectItem>
                          <SelectItem value="SolidWorks">SolidWorks</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Robot Kits */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Bộ kit robot</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="equipmentDetails.robotKits.quantity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Số lượng kit</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-robotkit-quantity"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="equipmentDetails.robotKits.type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Loại kit robot</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="VD: mBot v1.1, Arduino Uno Starter Kit"
                            {...field}
                            data-testid="input-robotkit-type"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Tools */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Dụng cụ</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addTool}
                    data-testid="button-add-tool"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Thêm dụng cụ
                  </Button>
                </div>
                <div className="space-y-3">
                  {tools.map((tool, index) => (
                    <div key={index} className="grid grid-cols-12 gap-2 items-end">
                      <div className="col-span-5">
                        <Input
                          placeholder="Tên dụng cụ"
                          value={tool.name}
                          onChange={(e) => updateTool(index, "name", e.target.value)}
                          data-testid={`input-tool-name-${index}`}
                        />
                      </div>
                      <div className="col-span-2">
                        <Input
                          type="number"
                          placeholder="Số lượng"
                          value={tool.quantity}
                          onChange={(e) => updateTool(index, "quantity", parseInt(e.target.value) || 1)}
                          data-testid={`input-tool-quantity-${index}`}
                        />
                      </div>
                      <div className="col-span-4">
                        <Input
                          placeholder="Mô tả"
                          value={tool.description}
                          onChange={(e) => updateTool(index, "description", e.target.value)}
                          data-testid={`input-tool-description-${index}`}
                        />
                      </div>
                      <div className="col-span-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeTool(index)}
                          data-testid={`button-remove-tool-${index}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Consumables */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Vật liệu tiêu hao</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addConsumable}
                    data-testid="button-add-consumable"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Thêm vật liệu
                  </Button>
                </div>
                <div className="space-y-3">
                  {consumables.map((consumable, index) => (
                    <div key={index} className="grid grid-cols-12 gap-2 items-end">
                      <div className="col-span-5">
                        <Input
                          placeholder="Tên vật liệu"
                          value={consumable.name}
                          onChange={(e) => updateConsumable(index, "name", e.target.value)}
                          data-testid={`input-consumable-name-${index}`}
                        />
                      </div>
                      <div className="col-span-3">
                        <Input
                          type="number"
                          placeholder="Số lượng"
                          value={consumable.quantity}
                          onChange={(e) => updateConsumable(index, "quantity", parseInt(e.target.value) || 1)}
                          data-testid={`input-consumable-quantity-${index}`}
                        />
                      </div>
                      <div className="col-span-3">
                        <Select onValueChange={(value) => updateConsumable(index, "unit", value)}>
                          <SelectTrigger data-testid={`select-consumable-unit-${index}`}>
                            <SelectValue placeholder="Đơn vị" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="cái">cái</SelectItem>
                            <SelectItem value="bộ">bộ</SelectItem>
                            <SelectItem value="mét">mét</SelectItem>
                            <SelectItem value="kg">kg</SelectItem>
                            <SelectItem value="lít">lít</SelectItem>
                            <SelectItem value="hộp">hộp</SelectItem>
                            <SelectItem value="cuộn">cuộn</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="col-span-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeConsumable(index)}
                          data-testid={`button-remove-consumable-${index}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-between pt-6">
            <Button type="button" variant="outline" onClick={onBack} data-testid="button-back">
              Quay lại
            </Button>
            <Button type="submit" data-testid="button-continue">
              Tiếp tục
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}