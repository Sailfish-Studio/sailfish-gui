import projectData from './project-data';

// @why override-default-project.sb3 是 0 字节占位文件，原 arraybuffer-loader 只为产出
// 一个 byteLength=0 的 ArrayBuffer；直接内联等价对象，省掉 loader 与空二进制文件。
const overrideDefaultProject = new ArrayBuffer(0);
import backdrop from './cd21514d0531fdffb22204e0ec5ed84a.svg?raw';
import costume1 from './dango-cat.svg?raw';
import {TextEncoder} from '../tw-text-encoder';

const defaultProject = translator => {
    if (overrideDefaultProject.byteLength > 0) {
        return [{
            id: 0,
            assetType: 'Project',
            dataFormat: 'JSON',
            data: overrideDefaultProject
        }];
    }

    const encoder = new TextEncoder();

    const projectJson = projectData(translator);
    return [{
        // @why storage 以字符串为 key 缓存内建资源（Map<string>）；这里用 '0' 而不是 0，
        // 否则 load(Project, '0') 命中不了内建缓存，会退化到向 projectHost 发网络请求。
        id: '0',
        assetType: 'Project',
        dataFormat: 'JSON',
        data: encoder.encode(JSON.stringify(projectJson))
    }, {
        id: 'cd21514d0531fdffb22204e0ec5ed84a',
        assetType: 'ImageVector',
        dataFormat: 'SVG',
        data: encoder.encode(backdrop)
    }, {
        id: '927d672925e7b99f7813735c484c6922',
        assetType: 'ImageVector',
        dataFormat: 'SVG',
        data: encoder.encode(costume1)
    }];
};

export default defaultProject;
